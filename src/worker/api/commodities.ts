import { Hono } from 'hono';
import { z } from 'zod';

type Environment = {
  DB: D1Database;
};

const commoditySchema = z.object({
  commodity_name: z.string().min(1),
  commodity_symbol: z.string().min(1),
  category: z.enum(['metals', 'energy', 'agriculture', 'livestock', 'softs']),
  current_price: z.number().positive(),
  unit: z.string().min(1),
  minimum_trade_size: z.number().positive(),
  contract_size: z.number().positive(),
  margin_requirement: z.number().positive(),
  trading_hours: z.string().min(1),
  is_active: z.boolean().default(true),
  is_hidden_from_clients: z.boolean().default(false),
  exchange: z.string().min(1),
  expiry_date: z.string().optional(),
  description: z.string().min(1)
});

const commoditiesRoutes = new Hono<{ Bindings: Environment }>();

// Get all commodities (admin)
commoditiesRoutes.get('/admin/commodities', async (c) => {
  try {
    const stmt = c.env.DB.prepare(`
      SELECT * FROM commodities 
      ORDER BY created_at DESC
    `);
    const result = await stmt.all();
    return c.json(result.results);
  } catch (error) {
    console.error('Error fetching commodities:', error);
    return c.json({ error: 'Failed to fetch commodities' }, 500);
  }
});

// Get commodities for clients (only active and not hidden)
commoditiesRoutes.get('/commodities', async (c) => {
  try {
    const stmt = c.env.DB.prepare(`
      SELECT * FROM commodities 
      WHERE is_active = TRUE AND is_hidden_from_clients = FALSE
      ORDER BY category ASC, commodity_name ASC
    `);
    const result = await stmt.all();
    return c.json(result.results);
  } catch (error) {
    console.error('Error fetching commodities:', error);
    return c.json({ error: 'Failed to fetch commodities' }, 500);
  }
});

// Create commodity (admin)
commoditiesRoutes.post('/admin/commodities', async (c) => {
  try {
    const body = await c.req.json();
    const validatedData = commoditySchema.parse(body);

    const stmt = c.env.DB.prepare(`
      INSERT INTO commodities (
        commodity_name, commodity_symbol, category, current_price, unit,
        minimum_trade_size, contract_size, margin_requirement, trading_hours,
        is_active, is_hidden_from_clients, exchange, expiry_date, description
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const result = await stmt.bind(
      validatedData.commodity_name,
      validatedData.commodity_symbol,
      validatedData.category,
      validatedData.current_price,
      validatedData.unit,
      validatedData.minimum_trade_size,
      validatedData.contract_size,
      validatedData.margin_requirement,
      validatedData.trading_hours,
      validatedData.is_active,
      validatedData.is_hidden_from_clients,
      validatedData.exchange,
      validatedData.expiry_date || null,
      validatedData.description
    ).run();

    return c.json({ success: true, id: result.meta?.last_row_id });
  } catch (error) {
    console.error('Error creating commodity:', error);
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Invalid data', details: error.errors }, 400);
    }
    return c.json({ error: 'Failed to create commodity' }, 500);
  }
});

// Update commodity (admin)
commoditiesRoutes.put('/admin/commodities/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const validatedData = commoditySchema.parse(body);

    const stmt = c.env.DB.prepare(`
      UPDATE commodities SET
        commodity_name = ?, commodity_symbol = ?, category = ?, current_price = ?, unit = ?,
        minimum_trade_size = ?, contract_size = ?, margin_requirement = ?, trading_hours = ?,
        is_active = ?, is_hidden_from_clients = ?, exchange = ?, expiry_date = ?, description = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    
    const result = await stmt.bind(
      validatedData.commodity_name,
      validatedData.commodity_symbol,
      validatedData.category,
      validatedData.current_price,
      validatedData.unit,
      validatedData.minimum_trade_size,
      validatedData.contract_size,
      validatedData.margin_requirement,
      validatedData.trading_hours,
      validatedData.is_active,
      validatedData.is_hidden_from_clients,
      validatedData.exchange,
      validatedData.expiry_date || null,
      validatedData.description,
      id
    ).run();

    if (result.meta?.changes === 0) {
      return c.json({ error: 'Commodity not found' }, 404);
    }

    return c.json({ success: true });
  } catch (error) {
    console.error('Error updating commodity:', error);
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Invalid data', details: error.errors }, 400);
    }
    return c.json({ error: 'Failed to update commodity' }, 500);
  }
});

// Delete commodity (admin)
commoditiesRoutes.delete('/admin/commodities/:id', async (c) => {
  try {
    const id = c.req.param('id');
    
    const stmt = c.env.DB.prepare('DELETE FROM commodities WHERE id = ?');
    const result = await stmt.bind(id).run();

    if (result.meta?.changes === 0) {
      return c.json({ error: 'Commodity not found' }, 404);
    }

    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting commodity:', error);
    return c.json({ error: 'Failed to delete commodity' }, 500);
  }
});

export default commoditiesRoutes;
