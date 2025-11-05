import { Hono } from 'hono';
import { z } from 'zod';

type Environment = {
  DB: D1Database;
};

const processDepositSchema = z.object({
  status: z.enum(['completed', 'failed']),
  notes: z.string().optional(),
  processed_at: z.string()
});

const createDepositSchema = z.object({
  amount: z.number().positive(),
  currency: z.string().default('USD'),
  deposit_method: z.enum(['bank_wire', 'credit_card', 'crypto']),
  transaction_id: z.string().optional(),
  notes: z.string().optional(),
  bank_details: z.any().optional(),
  card_details: z.any().optional(),
  crypto_details: z.any().optional(),
});

const depositsRoutes = new Hono<{ Bindings: Environment }>();

// Create a new deposit (client)
depositsRoutes.post('/', async (c) => {
  try {
    let body;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: 'Invalid JSON in request body' }, 400);
    }

    const data = createDepositSchema.safeParse(body);
    if (!data.success) {
      return c.json({ error: 'Invalid data', details: data.error.issues }, 400);
    }

    // In lieu of real auth, use a mock user id
    const userId = 'user123';

    const insert = await c.env.DB.prepare(`
      INSERT INTO client_deposits (
        user_id, amount, currency, deposit_method, transaction_id, status, notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, 'pending', ?, datetime('now'), datetime('now'))
    `).bind(
      userId,
      data.data.amount,
      data.data.currency,
      data.data.deposit_method,
      data.data.transaction_id || null,
      data.data.notes || null,
    ).run();

    return c.json({
      id: insert.meta.last_row_id,
      user_id: userId,
      ...data.data,
      status: 'pending',
      created_at: new Date().toISOString(),
    }, 201);
  } catch (error) {
    console.error('Error creating deposit:', error);
    return c.json({ error: 'Failed to create deposit' }, 500);
  }
});

// Get all client deposits (admin)
depositsRoutes.get('/admin/client-deposits', async (c) => {
  try {
    const stmt = c.env.DB.prepare(`
      SELECT 
        cd.*,
        up.first_name || ' ' || up.last_name as user_name,
        up.first_name || up.last_name as user_email,
        cb.cash_balance as client_balance
      FROM client_deposits cd
      LEFT JOIN user_profiles up ON cd.user_id = up.user_id
      LEFT JOIN client_balances cb ON cd.user_id = cb.user_id
      ORDER BY cd.created_at DESC
    `);
    const result = await stmt.all();
    return c.json(result.results);
  } catch (error) {
    console.error('Error fetching client deposits:', error);
    return c.json({ error: 'Failed to fetch client deposits' }, 500);
  }
});

// Process deposit (admin - approve/reject)
depositsRoutes.patch('/admin/client-deposits/:id/process', async (c) => {
  try {
    const id = c.req.param('id');
    let body;
    
    try {
      body = await c.req.json();
    } catch (jsonError) {
      console.error('Invalid JSON in request body:', jsonError);
      return c.json({ error: 'Invalid JSON in request body' }, 400);
    }
    
    let validatedData;
    try {
      validatedData = processDepositSchema.parse(body);
    } catch (zodError) {
      console.error('Validation error:', zodError);
      return c.json({ error: 'Invalid data format', details: zodError instanceof z.ZodError ? zodError.errors : 'Validation failed' }, 400);
    }

    // First, get the deposit details
    const depositStmt = c.env.DB.prepare('SELECT * FROM client_deposits WHERE id = ?');
    const depositResult = await depositStmt.bind(id).first();
    
    if (!depositResult) {
      return c.json({ error: 'Deposit not found' }, 404);
    }

    const deposit = depositResult as { user_id: string; amount: number };

    // Update deposit status
    const updateStmt = c.env.DB.prepare(`
      UPDATE client_deposits 
      SET status = ?, notes = ?, processed_at = ?, updated_at = datetime('now')
      WHERE id = ?
    `);
    
    await updateStmt.bind(
      validatedData.status,
      validatedData.notes || null,
      validatedData.processed_at,
      id
    ).run();

    // If approved, update client balance
    if (validatedData.status === 'completed') {
      // Check if balance record exists
      const existingBalance = await c.env.DB.prepare(
        'SELECT * FROM client_balances WHERE user_id = ?'
      ).bind(deposit.user_id).first();

      if (existingBalance) {
        // Update existing balance
        const updateBalanceStmt = c.env.DB.prepare(`
          UPDATE client_balances SET
            cash_balance = cash_balance + ?,
            available_balance = available_balance + ?,
            total_equity = total_equity + ?,
            last_updated = datetime('now')
          WHERE user_id = ?
        `);
        
        await updateBalanceStmt.bind(
          deposit.amount,
          deposit.amount,
          deposit.amount,
          deposit.user_id
        ).run();
      } else {
        // Create new balance record
        const insertBalanceStmt = c.env.DB.prepare(`
          INSERT INTO client_balances (user_id, cash_balance, available_balance, total_equity, last_updated, created_at, updated_at)
          VALUES (?, ?, ?, ?, datetime('now'), datetime('now'), datetime('now'))
        `);
        
        await insertBalanceStmt.bind(
          deposit.user_id,
          deposit.amount,
          deposit.amount,
          deposit.amount
        ).run();
      }
    }

    return c.json({ success: true });
  } catch (error) {
    console.error('Error processing deposit:', error);
    return c.json({ error: 'Failed to process deposit', details: error instanceof Error ? error.message : 'Unknown error' }, 500);
  }
});

// Get client deposits for the current user (mock)
depositsRoutes.get('/client-deposits', async (c) => {
  try {
    const userId = 'user123';
    const stmt = c.env.DB.prepare(`
      SELECT * FROM client_deposits 
      WHERE user_id = ?
      ORDER BY created_at DESC
    `);
    const result = await stmt.bind(userId).all();
    return c.json(result.results);
  } catch (error) {
    console.error('Error fetching user deposits:', error);
    return c.json({ error: 'Failed to fetch user deposits' }, 500);
  }
});

// Get client deposits for a specific user
depositsRoutes.get('/client-deposits/:userId', async (c) => {
  try {
    const userId = c.req.param('userId');
    
    const stmt = c.env.DB.prepare(`
      SELECT * FROM client_deposits 
      WHERE user_id = ?
      ORDER BY created_at DESC
    `);
    const result = await stmt.bind(userId).all();
    return c.json(result.results);
  } catch (error) {
    console.error('Error fetching user deposits:', error);
    return c.json({ error: 'Failed to fetch user deposits' }, 500);
  }
});

// Get client balance (mock current user)
depositsRoutes.get('/client-balance', async (c) => {
  try {
    const userId = 'user123';
    const row = await c.env.DB.prepare(
      `SELECT cash_balance, available_balance, portfolio_value, total_equity, currency 
       FROM client_balances WHERE user_id = ?`
    ).bind(userId).first();

    if (!row) {
      return c.json({
        cash_balance: 0,
        available_balance: 0,
        portfolio_value: 0,
        total_equity: 0,
        currency: 'USD'
      });
    }

    return c.json(row);
  } catch (error) {
    console.error('Error fetching client balance:', error);
    return c.json({ error: 'Failed to fetch client balance' }, 500);
  }
});

export default depositsRoutes;
