import { Hono } from 'hono';
import { z } from 'zod';

type Bindings = {
  DB: D1Database;
};

const app = new Hono<{ Bindings: Bindings }>();

const createClientSchema = z.object({
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  country: z.string().min(1),
  date_of_birth: z.string(),
  address: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  postal_code: z.string().nullable().optional(),
  role: z.string().default('client'),
  account_status: z.string().default('active'),
  risk_score: z.number().min(0).max(100).default(50),
  notes: z.string().nullable().optional(),
});

app.post('/admin/create-client', async (c) => {
  try {
    const body = (await c.req.json()) as unknown;
    const data = createClientSchema.parse(body);

    // Generate a unique user_id
    const user_id = `client_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    // Insert into user_profiles table
    const result = await c.env.DB.prepare(`
      INSERT INTO user_profiles (
        user_id, role, first_name, last_name, email, phone, country, 
        date_of_birth, address, city, postal_code, is_verified, 
        account_status, risk_score, notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).bind(
      user_id,
      data.role,
      data.first_name,
      data.last_name,
      data.email,
      data.phone,
      data.country,
      data.date_of_birth,
      data.address,
      data.city,
      data.postal_code,
      false, // is_verified starts as false
      data.account_status,
      data.risk_score,
      data.notes
    ).run();

    if (!result.success) {
      throw new Error('Failed to create client profile');
    }

    // Create initial client balance record
    await c.env.DB.prepare(`
      INSERT INTO client_balances (
        user_id, cash_balance, available_balance, margin_balance, 
        portfolio_value, total_equity, currency, created_at, updated_at
      ) VALUES (?, 0, 0, 0, 0, 0, 'USD', datetime('now'), datetime('now'))
    `).bind(user_id).run();

    // Create initial analytics record
    await c.env.DB.prepare(`
      INSERT INTO client_analytics (
        user_id, total_deposits, total_withdrawals, total_trades,
        avg_trade_size, portfolio_value, profit_loss, activity_score,
        engagement_score, retention_score, overall_potential_score,
        last_calculated_at, created_at, updated_at
      ) VALUES (?, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50, datetime('now'), datetime('now'), datetime('now'))
    `).bind(user_id).run();

    return c.json({ 
      success: true, 
      message: 'Client created successfully',
      user_id: user_id
    });

  } catch (error) {
    console.error('Error creating client:', error);
    
    if (error instanceof z.ZodError) {
      return c.json({ 
        success: false, 
        error: 'Invalid data provided',
        details: error.errors
      }, 400);
    }

    return c.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to create client'
    }, 500);
  }
});

export default app;
