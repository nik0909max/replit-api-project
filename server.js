import 'dotenv/config';
import { createServer } from 'vite';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { ReplitAuthService } from './server/auth.js';
import { ReplitAPIClient } from './server/client.js';
import { 
  createRateLimiter, 
  cacheMiddleware, 
  createReplitErrorHandler, 
  compressionMiddleware 
} from './server/middleware.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

class ReplitAPIServer {
  constructor() {
    this.app = express();
    this.port = process.env.PORT || 5000;
    this.authService = new ReplitAuthService();
    this.apiClient = new ReplitAPIClient();
    
    this.setupMiddleware();
    this.setupRoutes();
    // Error handling is setup in start() to ensure it's last
  }

  setupMiddleware() {
    // Security headers
    this.app.use(helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
      contentSecurityPolicy: false // Disabled to avoid conflict with Vite/React in dev
    }));

    // CORS configuration
    this.app.use(cors({
      origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE']
    }));

    // Request logging
    this.app.use(morgan('combined'));

    // Compression
    this.app.use(compressionMiddleware);

    // Body parsing
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true }));

    // Rate limiting
    this.app.use(createRateLimiter(60 * 1000, 100, req => req.ip));
  }

  setupRoutes() {
    // Health check
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        version: process.env.npm_package_version || '1.0.0'
      });
    });

    // Replit API proxy routes
    const apiRouter = express.Router();

    // Auth validation middleware
    const validateReplitAuth = async (req, res, next) => {
      const apiKey = req.headers['x-replit-api-key'] || process.env.REPLIT_API_KEY;
      
      if (!apiKey) {
        return res.status(401).json({
          error: "Missing Replit API key",
          documentation: "https://docs.replit.com/api"
        });
      }
      
      const isValid = await this.authService.validateApiKey(apiKey);
      // Allow if strictly matches env var in dev, even if validation logic fails (e.g. offline)
      if (!isValid) {
        if (process.env.NODE_ENV === 'development' && apiKey === process.env.REPLIT_API_KEY) {
            // pass
        } else {
            return res.status(401).json({ error: "Invalid Replit API key" });
        }
      }
      
      req.replitApiKey = apiKey;
      next();
    };

    apiRouter.use(validateReplitAuth);
    // Rate limit for API key
    apiRouter.use(createRateLimiter(60 * 1000, 1000, req => req.replitApiKey));

    // Get repl information
    apiRouter.get('/repls/:replId', 
      cacheMiddleware(300), // Cache for 5 minutes
      async (req, res, next) => {
        try {
          const { replId } = req.params;
          const response = await this.apiClient.getRepl(replId, req.replitApiKey);
          
          if (!response.ok) {
            throw new Error(`Replit API returned ${response.status}`);
          }

          const replData = await response.json();
          res.json({
            success: true,
            data: replData,
            cached: false
          });
        } catch (error) {
          next(error);
        }
      }
    );

    // Create new repl
    apiRouter.post('/repls',
      createRateLimiter(5 * 60 * 1000, 10, req => req.replitApiKey),
      async (req, res, next) => {
        try {
          const { title, language, template } = req.body;
          
          const response = await this.apiClient.requestWithRetry(
            'https://api.replit.com/v1/repls',
            {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${req.replitApiKey}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                title: title || 'New Repl',
                language: language || 'nodejs',
                template: template || 'nodejs'
              })
            }
          );

          if (!response.ok) {
            throw new Error(`Failed to create repl: ${response.status}`);
          }

          const repl = await response.json();
          res.status(201).json({
            success: true,
            data: repl,
            message: 'Repl created successfully'
          });
        } catch (error) {
          next(error);
        }
      }
    );

    this.app.use('/api/replit', apiRouter);
  }

  async start() {
    // Vite integration
    if (process.env.NODE_ENV === 'production') {
      this.app.use(express.static(path.join(__dirname, 'dist')));
      this.app.get('*', (req, res, next) => {
        if (req.url.startsWith('/api/replit')) return next();
        res.sendFile(path.join(__dirname, 'dist', 'index.html'));
      });
    } else {
      const vite = await createServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      this.app.use(vite.middlewares);
    }

    // Global error handler
    this.app.use(createReplitErrorHandler());

    this.app.listen(this.port, '0.0.0.0', () => {
      console.log(`
🚀 Replit API Server running!
📍 Port: ${this.port}
🌍 Environment: ${process.env.NODE_ENV || 'development'}
📚 Documentation: /health for status
      `);
    });
  }
}

const server = new ReplitAPIServer();
server.start();
