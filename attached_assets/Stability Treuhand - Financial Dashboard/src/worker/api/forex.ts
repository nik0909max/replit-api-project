import { Hono } from 'hono';
import { z } from 'zod';

type Environment = {
  DB: D1Database;
};

const forexSchema = z.object({
  pair_symbol: z.string().min(1),
  pair_name: z.string().min(1),
  base_currency: z.string().min(1),
  quote_currency: z.string().min(1),
  current_rate: z.number().positive(),
  spread: z.number().positive(),
  minimum_trade_size: z.number().positive(),
  maximum_leverage: z.number().positive(),
  is_active: z.boolean().default(true),
  is_hidden_from_clients: z.boolean().default(false)
});

const forexRoutes = new Hono<{ Bindings: Environment }>();

// Get all forex pairs (admin)
forexRoutes.get('/admin/forex-pairs', async (c) => {
  try {
    const stmt = c.env.DB.prepare(`
      SELECT * FROM forex_pairs 
      ORDER BY created_at DESC
    `);
    const result = await stmt.all();
    return c.json(result.results);
  } catch (error) {
    console.error('Error fetching forex pairs:', error);
    return c.json({ error: 'Failed to fetch forex pairs' }, 500);
  }
});

// Get forex pairs for clients (only active and not hidden)
forexRoutes.get('/forex-pairs', async (c) => {
  try {
    const stmt = c.env.DB.prepare(`
      SELECT * FROM forex_pairs 
      WHERE is_active = TRUE AND is_hidden_from_clients = FALSE
      ORDER BY pair_symbol ASC
    `);
    const result = await stmt.all();
    return c.json(result.results);
  } catch (error) {
    console.error('Error fetching forex pairs:', error);
    return c.json({ error: 'Failed to fetch forex pairs' }, 500);
  }
});

// Create forex pair (admin)
forexRoutes.post('/admin/forex-pairs', async (c) => {
  try {
    const body = await c.req.json();
    const validatedData = forexSchema.parse(body);

    const stmt = c.env.DB.prepare(`
      INSERT INTO forex_pairs (
        pair_symbol, pair_name, base_currency, quote_currency,
        current_rate, spread, minimum_trade_size, maximum_leverage,
        is_active, is_hidden_from_clients
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const result = await stmt.bind(
      validatedData.pair_symbol,
      validatedData.pair_name,
      validatedData.base_currency,
      validatedData.quote_currency,
      validatedData.current_rate,
      validatedData.spread,
      validatedData.minimum_trade_size,
      validatedData.maximum_leverage,
      validatedData.is_active,
      validatedData.is_hidden_from_clients
    ).run();

    return c.json({ success: true, id: result.meta?.last_row_id });
  } catch (error) {
    console.error('Error creating forex pair:', error);
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Invalid data', details: error.errors }, 400);
    }
    return c.json({ error: 'Failed to create forex pair' }, 500);
  }
});

// Update forex pair (admin)
forexRoutes.put('/admin/forex-pairs/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const validatedData = forexSchema.parse(body);

    const stmt = c.env.DB.prepare(`
      UPDATE forex_pairs SET
        pair_symbol = ?, pair_name = ?, base_currency = ?, quote_currency = ?,
        current_rate = ?, spread = ?, minimum_trade_size = ?, maximum_leverage = ?,
        is_active = ?, is_hidden_from_clients = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    
    const result = await stmt.bind(
      validatedData.pair_symbol,
      validatedData.pair_name,
      validatedData.base_currency,
      validatedData.quote_currency,
      validatedData.current_rate,
      validatedData.spread,
      validatedData.minimum_trade_size,
      validatedData.maximum_leverage,
      validatedData.is_active,
      validatedData.is_hidden_from_clients,
      id
    ).run();

    if (result.meta?.changes === 0) {
      return c.json({ error: 'Forex pair not found' }, 404);
    }

    return c.json({ success: true });
  } catch (error) {
    console.error('Error updating forex pair:', error);
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Invalid data', details: error.errors }, 400);
    }
    return c.json({ error: 'Failed to update forex pair' }, 500);
  }
});

// Delete forex pair (admin)
forexRoutes.delete('/admin/forex-pairs/:id', async (c) => {
  try {
    const id = c.req.param('id');
    
    const stmt = c.env.DB.prepare('DELETE FROM forex_pairs WHERE id = ?');
    const result = await stmt.bind(id).run();

    if (result.meta?.changes === 0) {
      return c.json({ error: 'Forex pair not found' }, 404);
    }

    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting forex pair:', error);
    return c.json({ error: 'Failed to delete forex pair' }, 500);
  }
});

export default forexRoutes;
