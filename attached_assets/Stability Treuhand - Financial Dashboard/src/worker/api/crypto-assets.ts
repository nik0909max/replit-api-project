import { Hono } from "hono";

type Bindings = {
  DB: D1Database;
};

const app = new Hono<{ Bindings: Bindings }>();

// Get all crypto assets
app.get('/', async (c) => {
  try {
    const db = c.env.DB;
    const result = await db.prepare(`
      SELECT * FROM crypto_assets
      ORDER BY symbol ASC
    `).all();
    
    return c.json(result.results || []);
  } catch (error) {
    console.error('Error fetching crypto assets:', error);
    return c.json({ error: 'Failed to fetch crypto assets' }, 500);
  }
});

// Get crypto asset by ID
app.get('/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const db = c.env.DB;
    
    const result = await db.prepare(`
      SELECT * FROM crypto_assets WHERE id = ?
    `).bind(id).first();
    
    if (!result) {
      return c.json({ error: 'Crypto asset not found' }, 404);
    }
    
    return c.json(result);
  } catch (error) {
    console.error('Error fetching crypto asset:', error);
    return c.json({ error: 'Failed to fetch crypto asset' }, 500);
  }
});

// Create new crypto asset
app.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const db = c.env.DB;
    
    const { 
      symbol,
      name,
      current_price,
      market_cap,
      volume_24h,
      price_change_24h,
      price_change_percent_24h
    } = body;
    
    if (!symbol || !name || current_price === undefined) {
      return c.json({ error: 'Missing required fields' }, 400);
    }
    
    const result = await db.prepare(`
      INSERT INTO crypto_assets (
        symbol, name, current_price, market_cap, volume_24h,
        price_change_24h, price_change_percent_24h,
        last_updated, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'), datetime('now'))
    `).bind(
      symbol, name, current_price, market_cap, volume_24h,
      price_change_24h, price_change_percent_24h
    ).run();
    
    return c.json({ 
      success: true, 
      data: { id: result.meta.last_row_id, ...body } 
    });
  } catch (error) {
    console.error('Error creating crypto asset:', error);
    return c.json({ error: 'Failed to create crypto asset' }, 500);
  }
});

// Update crypto asset
app.patch('/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const db = c.env.DB;
    
    const updateFields = [];
    const values = [];
    
    const allowedFields = [
      'symbol', 'name', 'current_price', 'market_cap', 'volume_24h',
      'price_change_24h', 'price_change_percent_24h'
    ];
    
    for (const field of allowedFields) {
      const record = body as Record<string, unknown>;
      if (Object.prototype.hasOwnProperty.call(record, field)) {
        updateFields.push(`${field} = ?`);
        values.push(record[field]);
      }
    }
    
    if (updateFields.length === 0) {
      return c.json({ error: 'No valid fields to update' }, 400);
    }
    
    updateFields.push('updated_at = datetime(\'now\')');
    updateFields.push('last_updated = datetime(\'now\')');
    values.push(id);
    
    const query = `UPDATE crypto_assets SET ${updateFields.join(', ')} WHERE id = ?`;
    const result = await db.prepare(query).bind(...values).run();
    
    if (result.meta.changes === 0) {
      return c.json({ error: 'Crypto asset not found' }, 404);
    }
    
    return c.json({ success: true, data: { id, ...body } });
  } catch (error) {
    console.error('Error updating crypto asset:', error);
    return c.json({ error: 'Failed to update crypto asset' }, 500);
  }
});

// Delete crypto asset
app.delete('/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const db = c.env.DB;
    
    const result = await db.prepare('DELETE FROM crypto_assets WHERE id = ?').bind(id).run();
    
    if (result.meta.changes === 0) {
      return c.json({ error: 'Crypto asset not found' }, 404);
    }
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting crypto asset:', error);
    return c.json({ error: 'Failed to delete crypto asset' }, 500);
  }
});

export default app;
