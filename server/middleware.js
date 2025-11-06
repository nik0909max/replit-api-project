import rateLimit from 'express-rate-limit';
import Redis from 'ioredis';
import NodeCache from 'node-cache';
import compression from 'compression';

// Redis store for production
const redisStore = process.env.REDIS_URL 
  ? new Redis(process.env.REDIS_URL)
  : null;

export const createRateLimiter = (windowMs, max, keyGenerator) => {
  return rateLimit({
    windowMs,
    max,
    keyGenerator,
    handler: (req, res) => {
      res.status(429).json({
        error: "Too many requests",
        message: `Rate limit exceeded. Try again in ${Math.ceil(windowMs / 1000)} seconds`,
        limit: max,
        window: `${windowMs / 1000} seconds`
      });
    },
    // Use Redis if available, otherwise default memory store
    store: redisStore ? {
      incr: async (key, cb) => {
        try {
            const current = await redisStore.incr(key);
            if (current === 1) {
                await redisStore.expire(key, Math.ceil(windowMs / 1000));
            }
            cb(null, current);
        } catch (e) {
            cb(e);
        }
      },
      decrement: (key) => {
          // simplified decrement for redis
          redisStore.decr(key);
      },
      resetKey: (key) => {
          redisStore.del(key);
      }
    } : undefined 
  });
};

const replCache = new NodeCache({ stdTTL: 300 }); // 5 minutes cache

export const cacheMiddleware = (duration) => {
  return (req, res, next) => {
    // Skip caching for non-GET requests
    if (req.method !== 'GET') {
        return next();
    }

    const key = `replit_${req.originalUrl}_${JSON.stringify(req.query)}`;
    const cachedResponse = replCache.get(key);

    if (cachedResponse) {
      console.log('Serving from cache:', key);
      return res.json(cachedResponse);
    }

    // Override res.json to cache responses
    const originalJson = res.json;
    res.json = function(data) {
      replCache.set(key, data, duration);
      originalJson.call(this, data);
    };

    next();
  };
};

export const createReplitErrorHandler = () => {
  return (error, req, res, next) => {
    console.error('Replit API Error:', {
      endpoint: req.originalUrl,
      method: req.method,
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      timestamp: new Date().toISOString()
    });

    // Replit API specific errors
    if (error.message && error.message.includes('rate limit')) {
      return res.status(429).json({
        error: "Rate limit exceeded",
        retryAfter: "60 seconds",
        documentation: "https://docs.replit.com/api/rate-limits"
      });
    }

    if (error.message && error.message.includes('invalid api key')) {
      return res.status(401).json({
        error: "Invalid Replit API key",
        solution: "Check your API key in environment variables"
      });
    }

    if (error.message && error.message.includes('repl not found')) {
      return res.status(404).json({
        error: "Repl not found",
        solution: "Check the repl ID or permissions"
      });
    }

    // Generic error response
    res.status(500).json({
      error: "Internal server error",
      requestId: req.id || Date.now().toString(), 
      ...(process.env.NODE_ENV === 'development' && { details: error.message })
    });
  };
};

export const compressionMiddleware = compression({
  level: 6,
  threshold: 1024, 
  filter: (req, res) => {
    if (req.headers['x-no-compression']) return false;
    return compression.filter(req, res);
  }
});
