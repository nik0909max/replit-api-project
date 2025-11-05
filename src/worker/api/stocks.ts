import { Hono } from "hono";
import TwelveDataService from '../services/stockService';

type Bindings = {
  DB: D1Database;
  TWELVE_DATA_API_KEY: string;
};

const app = new Hono<{ Bindings: Bindings }>();

// Get all stocks
app.get('/', async (c) => {
  try {
    const db = c.env.DB;
    const result = await db.prepare(`
      SELECT 
        s.*,
        c.company_name,
        c.industry,
        c.description as company_description
      FROM stocks s
      LEFT JOIN companies c ON s.company_id = c.id
      WHERE s.is_hidden_from_clients = 0
      ORDER BY s.stock_symbol ASC
    `).all();
    
    return c.json(result.results || []);
  } catch (error) {
    console.error('Error fetching stocks:', error);
    return c.json({ error: 'Failed to fetch stocks' }, 500);
  }
});

// Get stock by ID
app.get('/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const db = c.env.DB;
    
    const result = await db.prepare(`
      SELECT 
        s.*,
        c.company_name,
        c.industry,
        c.description as company_description
      FROM stocks s
      LEFT JOIN companies c ON s.company_id = c.id
      WHERE s.id = ?
    `).bind(id).first();
    
    if (!result) {
      return c.json({ error: 'Stock not found' }, 404);
    }
    
    return c.json(result);
  } catch (error) {
    console.error('Error fetching stock:', error);
    return c.json({ error: 'Failed to fetch stock' }, 500);
  }
});

// Create new stock
app.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const db = c.env.DB;
    
    const { 
      company_id, 
      stock_symbol, 
      stock_name, 
      current_price, 
      previous_close,
      daily_change,
      daily_change_percent,
      volume,
      market_cap,
      pe_ratio,
      dividend_yield,
      fifty_two_week_high,
      fifty_two_week_low,
      sector,
      exchange,
      currency = 'USD',
      is_outdated = false,
      is_hidden_from_clients = false
    } = body;
    
    if (!company_id || !stock_symbol || !stock_name || current_price === undefined) {
      return c.json({ error: 'Missing required fields' }, 400);
    }
    
    const result = await db.prepare(`
      INSERT INTO stocks (
        company_id, stock_symbol, stock_name, current_price, previous_close,
        daily_change, daily_change_percent, volume, market_cap, pe_ratio,
        dividend_yield, fifty_two_week_high, fifty_two_week_low, sector,
        exchange, currency, is_outdated, is_hidden_from_clients, 
        last_price_update, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 
                datetime('now'), datetime('now'), datetime('now'))
    `).bind(
      company_id, stock_symbol, stock_name, current_price, previous_close,
      daily_change, daily_change_percent, volume, market_cap, pe_ratio,
      dividend_yield, fifty_two_week_high, fifty_two_week_low, sector,
      exchange, currency, is_outdated, is_hidden_from_clients
    ).run();
    
    return c.json({ 
      success: true, 
      data: { id: result.meta.last_row_id, ...body } 
    });
  } catch (error) {
    console.error('Error creating stock:', error);
    return c.json({ error: 'Failed to create stock' }, 500);
  }
});

// Update stock
app.patch('/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const db = c.env.DB;
    
    // Build dynamic update query
    const updateFields = [];
    const values = [];
    
    const allowedFields = [
      'company_id', 'stock_symbol', 'stock_name', 'current_price', 'previous_close',
      'daily_change', 'daily_change_percent', 'volume', 'market_cap', 'pe_ratio',
      'dividend_yield', 'fifty_two_week_high', 'fifty_two_week_low', 'sector',
      'exchange', 'currency', 'is_outdated', 'is_hidden_from_clients'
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
    updateFields.push('last_price_update = datetime(\'now\')');
    values.push(id);
    
    const query = `UPDATE stocks SET ${updateFields.join(', ')} WHERE id = ?`;
    const result = await db.prepare(query).bind(...values).run();
    
    if (result.meta.changes === 0) {
      return c.json({ error: 'Stock not found' }, 404);
    }
    
    return c.json({ success: true, data: { id, ...body } });
  } catch (error) {
    console.error('Error updating stock:', error);
    return c.json({ error: 'Failed to update stock' }, 500);
  }
});

// Delete stock
app.delete('/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const db = c.env.DB;
    
    const result = await db.prepare('DELETE FROM stocks WHERE id = ?').bind(id).run();
    
    if (result.meta.changes === 0) {
      return c.json({ error: 'Stock not found' }, 404);
    }
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting stock:', error);
    return c.json({ error: 'Failed to delete stock' }, 500);
  }
});

// Get stock holders for a specific stock
app.get('/:stockId/holders', async (c) => {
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

// Fetch real-time stock price using TwelveData API
app.get('/:symbol/quote', async (c) => {
  try {
    const symbol = c.req.param('symbol');
    const twelveDataService = new TwelveDataService(c.env.TWELVE_DATA_API_KEY);
    
    const quote = await twelveDataService.fetchStockQuote(symbol);
    
    return c.json({
      symbol: quote.symbol,
      name: quote.name,
      price: parseFloat(quote.close),
      change: parseFloat(quote.change),
      change_percent: parseFloat(quote.percent_change),
      volume: parseInt(quote.volume),
      previous_close: parseFloat(quote.previous_close),
      fifty_two_week_high: parseFloat(quote.fifty_two_week.high),
      fifty_two_week_low: parseFloat(quote.fifty_two_week.low),
      last_updated: quote.datetime
    });
  } catch (error) {
    console.error('Error fetching stock quote:', error);
    return c.json({ error: 'Failed to fetch stock quote' }, 500);
  }
});

// Search stocks
app.get('/search/:query', async (c) => {
  try {
    const query = c.req.param('query');
    const db = c.env.DB;
    
    const result = await db.prepare(`
      SELECT 
        s.*,
        c.company_name,
        c.industry
      FROM stocks s
      LEFT JOIN companies c ON s.company_id = c.id
      WHERE (s.stock_symbol LIKE ? OR s.stock_name LIKE ? OR c.company_name LIKE ?)
        AND s.is_hidden_from_clients = 0
      ORDER BY s.stock_symbol ASC
      LIMIT 20
    `).bind(`%${query}%`, `%${query}%`, `%${query}%`).all();
    
    return c.json(result.results || []);
  } catch (error) {
    console.error('Error searching stocks:', error);
    return c.json({ error: 'Failed to search stocks' }, 500);
  }
});

export default app;
