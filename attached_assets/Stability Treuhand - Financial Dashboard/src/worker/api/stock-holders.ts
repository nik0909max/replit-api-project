import { Hono } from "hono";

type Bindings = {
  DB: D1Database;
};

const app = new Hono<{ Bindings: Bindings }>();

// Get stock holders for a specific stock
app.get('/:stockId', async (c) => {
  try {
    const stockId = c.req.param('stockId');
    const db = c.env.DB;
    
    const result = await db.prepare(`
      SELECT 
        sh.*,
        s.stock_symbol,
        s.stock_name
      FROM stock_holders sh
      LEFT JOIN stocks s ON sh.stock_id = s.id
      WHERE sh.stock_id = ?
      ORDER BY sh.shares_owned DESC
    `).bind(stockId).all();
    
    return c.json(result.results || []);
  } catch (error) {
    console.error('Error fetching stock holders:', error);
    return c.json({ error: 'Failed to fetch stock holders' }, 500);
  }
});

// Get all stock holders
app.get('/', async (c) => {
  try {
    const db = c.env.DB;
    
    const result = await db.prepare(`
      SELECT 
        sh.*,
        s.stock_symbol,
        s.stock_name
      FROM stock_holders sh
      LEFT JOIN stocks s ON sh.stock_id = s.id
      ORDER BY sh.shares_owned DESC
    `).all();
    
    return c.json(result.results || []);
  } catch (error) {
    console.error('Error fetching stock holders:', error);
    return c.json({ error: 'Failed to fetch stock holders' }, 500);
  }
});

// Create new stock holder
app.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const db = c.env.DB;
    
    const { 
      holder_name, 
      holder_type, 
      stock_id, 
      shares_owned, 
      ownership_percentage,
      holder_status = 'active',
      contact_status = 'not_contacted',
      contact_email,
      contact_phone,
      notes,
      is_restricted = false,
      acquisition_date,
      cost_basis
    } = body;
    
    if (!holder_name || !holder_type || !stock_id || shares_owned === undefined) {
      return c.json({ error: 'Missing required fields' }, 400);
    }
    
    const result = await db.prepare(`
      INSERT INTO stock_holders (
        holder_name, holder_type, stock_id, shares_owned, ownership_percentage,
        holder_status, contact_status, contact_email, contact_phone, notes,
        is_restricted, acquisition_date, cost_basis, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).bind(
      holder_name, holder_type, stock_id, shares_owned, ownership_percentage,
      holder_status, contact_status, contact_email, contact_phone, notes,
      is_restricted, acquisition_date, cost_basis
    ).run();
    
    return c.json({ 
      success: true, 
      data: { id: result.meta.last_row_id, ...body } 
    });
  } catch (error) {
    console.error('Error creating stock holder:', error);
    return c.json({ error: 'Failed to create stock holder' }, 500);
  }
});

// Update stock holder
app.patch('/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const db = c.env.DB;
    
    // Build dynamic update query
    const updateFields = [];
    const values = [];
    
    const allowedFields = [
      'holder_name', 'holder_type', 'stock_id', 'shares_owned', 'ownership_percentage',
      'holder_status', 'contact_status', 'contact_email', 'contact_phone', 
      'last_contact_date', 'notes', 'is_restricted', 'acquisition_date', 'cost_basis'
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
    values.push(id);
    
    const query = `UPDATE stock_holders SET ${updateFields.join(', ')} WHERE id = ?`;
    const result = await db.prepare(query).bind(...values).run();
    
    if (result.meta.changes === 0) {
      return c.json({ error: 'Stock holder not found' }, 404);
    }
    
    return c.json({ success: true, data: { id, ...body } });
  } catch (error) {
    console.error('Error updating stock holder:', error);
    return c.json({ error: 'Failed to update stock holder' }, 500);
  }
});

// Delete stock holder
app.delete('/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const db = c.env.DB;
    
    const result = await db.prepare('DELETE FROM stock_holders WHERE id = ?').bind(id).run();
    
    if (result.meta.changes === 0) {
      return c.json({ error: 'Stock holder not found' }, 404);
    }
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting stock holder:', error);
    return c.json({ error: 'Failed to delete stock holder' }, 500);
  }
});

// Log contact attempt for stock holder
app.post('/:id/contact', async (c) => {
  try {
    const holderId = c.req.param('id');
    const body = await c.req.json();
    const db = c.env.DB;
    
    const { 
      contact_type, 
      subject, 
      message, 
      contacted_by,
      follow_up_required = false,
      follow_up_date
    } = body;
    
    if (!contact_type || !contacted_by) {
      return c.json({ error: 'Missing required fields' }, 400);
    }
    
    // Insert contact log
    await db.prepare(`
      INSERT INTO holder_contact_logs (
        holder_id, contact_type, contact_date, subject, message,
        contacted_by, follow_up_required, follow_up_date, created_at, updated_at
      ) VALUES (?, ?, datetime('now'), ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).bind(
      holderId, contact_type, subject, message, contacted_by, 
      follow_up_required, follow_up_date
    ).run();
    
    // Update stock holder's contact status and last contact date
    await db.prepare(`
      UPDATE stock_holders 
      SET contact_status = 'contacted', 
          last_contact_date = datetime('now'),
          updated_at = datetime('now')
      WHERE id = ?
    `).bind(holderId).run();
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Error logging contact:', error);
    return c.json({ error: 'Failed to log contact' }, 500);
  }
});

// Get contact logs for a stock holder
app.get('/:id/contacts', async (c) => {
  try {
    const holderId = c.req.param('id');
    const db = c.env.DB;
    
    const result = await db.prepare(`
      SELECT * FROM holder_contact_logs 
      WHERE holder_id = ? 
      ORDER BY contact_date DESC
    `).bind(holderId).all();
    
    return c.json(result.results || []);
  } catch (error) {
    console.error('Error fetching contact logs:', error);
    return c.json({ error: 'Failed to fetch contact logs' }, 500);
  }
});

export default app;
