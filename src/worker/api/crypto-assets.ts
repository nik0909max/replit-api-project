import { Hono } from "hono";

type Bindings = {
  DB: D1Database;
};

const app = new Hono<{ Bindings: Bindings }>();

// Get all crypto assets
app.get('/', async (c) => {
  return c.json({ 
    error: 'Crypto assets service not configured',
    message: 'The crypto assets pricing table is not available. This feature requires database migration or external API configuration. Please use the crypto funding endpoints at /api/admin/crypto-funding instead.',
    available_alternative: '/api/admin/crypto-funding',
    data: []
  }, 503);
});

// Get crypto asset by ID
app.get('/:id', async (c) => {
  return c.json({ 
    error: 'Crypto assets service not configured',
    message: 'The crypto assets pricing table is not available. This feature requires database migration or external API configuration.',
    available_alternative: '/api/admin/crypto-funding'
  }, 503);
});

// Create new crypto asset
app.post('/', async (c) => {
  return c.json({ 
    error: 'Crypto assets service not configured',
    message: 'The crypto assets pricing table is not available. This feature requires database migration or external API configuration. Please use the crypto funding endpoints at /api/admin/crypto-funding instead.',
    available_alternative: '/api/admin/crypto-funding'
  }, 503);
});

// Update crypto asset
app.patch('/:id', async (c) => {
  return c.json({ 
    error: 'Crypto assets service not configured',
    message: 'The crypto assets pricing table is not available. This feature requires database migration or external API configuration.',
    available_alternative: '/api/admin/crypto-funding'
  }, 503);
});

// Delete crypto asset
app.delete('/:id', async (c) => {
  return c.json({ 
    error: 'Crypto assets service not configured',
    message: 'The crypto assets pricing table is not available. This feature requires database migration or external API configuration.',
    available_alternative: '/api/admin/crypto-funding'
  }, 503);
});

export default app;
