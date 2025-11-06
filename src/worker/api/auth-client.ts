import { Hono } from 'hono';
import { z } from 'zod';
import { setCookie } from 'hono/cookie';

type Bindings = {
  DB: D1Database;
};

const app = new Hono<{ Bindings: Bindings }>();

// Registration schema
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  phone: z.string().min(1),
  country: z.string().min(1),
  date_of_birth: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  postal_code: z.string().optional(),
});

// Helper function to generate random token
const randomToken = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < 32; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
};

// Helper function to hash password
const hashPassword = async (password: string, salt: string): Promise<string> => {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + salt);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

// Helper function to create session
const createSession = async (db: D1Database, userId: string): Promise<string> => {
  const token = randomToken();
  const expiresAt = Date.now() + (30 * 24 * 60 * 60 * 1000); // 30 days
  await db.prepare(`
    INSERT INTO sessions (token, user_id, expires_at, created_at)
    VALUES (?, ?, ?, datetime('now'))
  `).bind(token, userId, expiresAt).run();
  return token;
};

// Ensure auth tables exist
async function ensureAuthTables(db: D1Database) {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS user_accounts (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      role TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `).run();
  
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
  `).run();
  
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS user_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL,
      first_name TEXT,
      last_name TEXT,
      email TEXT,
      phone TEXT,
      country TEXT,
      date_of_birth TEXT,
      address TEXT,
      city TEXT,
      postal_code TEXT,
      is_verified INTEGER DEFAULT 0,
      account_status TEXT DEFAULT 'active',
      risk_score INTEGER DEFAULT 50,
      last_activity_date TEXT,
      notes TEXT,
      assigned_to TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `).run();
  
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS client_balances (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT UNIQUE NOT NULL,
      cash_balance REAL DEFAULT 0,
      available_balance REAL DEFAULT 0,
      margin_balance REAL DEFAULT 0,
      portfolio_value REAL DEFAULT 0,
      total_equity REAL DEFAULT 0,
      currency TEXT DEFAULT 'USD',
      last_updated TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `).run();
  
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS client_analytics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT UNIQUE NOT NULL,
      total_deposits REAL DEFAULT 0,
      total_withdrawals REAL DEFAULT 0,
      total_trades INTEGER DEFAULT 0,
      avg_trade_size REAL DEFAULT 0,
      portfolio_value REAL DEFAULT 0,
      profit_loss REAL DEFAULT 0,
      activity_score REAL DEFAULT 0,
      engagement_score REAL DEFAULT 0,
      retention_score REAL DEFAULT 0,
      overall_potential_score REAL DEFAULT 50,
      last_calculated_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `).run();
}

// Client registration endpoint
app.post('/register', async (c) => {
  try {
    const body = await c.req.json() as unknown;
    const data = registerSchema.parse(body);
    
    await ensureAuthTables(c.env.DB);
    
    // Check if email already exists
    const existingUser = await c.env.DB.prepare(
      'SELECT id FROM user_accounts WHERE email = ?'
    ).bind(data.email).first();
    
    if (existingUser) {
      return c.json({ success: false, error: 'Email already registered' }, 400);
    }
    
    // Generate user ID and password hash
    const userId = `client_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const salt = randomToken().slice(0, 32);
    const password_hash = await hashPassword(data.password, salt);
    
    // Create user account
    await c.env.DB.prepare(`
      INSERT INTO user_accounts (id, email, password_hash, password_salt, role, created_at)
      VALUES (?, ?, ?, ?, 'client', datetime('now'))
    `).bind(userId, data.email, password_hash, salt).run();
    
    // Create user profile
    await c.env.DB.prepare(`
      INSERT INTO user_profiles (
        user_id, role, first_name, last_name, email, phone, country,
        date_of_birth, address, city, postal_code, is_verified,
        account_status, risk_score, notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).bind(
      userId,
      'client',
      data.first_name,
      data.last_name,
      data.email,
      data.phone,
      data.country,
      data.date_of_birth || null,
      data.address || null,
      data.city || null,
      data.postal_code || null,
      0, // not verified initially
      'active',
      50, // default risk score
      null // no notes initially
    ).run();
    
    // Create initial client balance record
    await c.env.DB.prepare(`
      INSERT INTO client_balances (
        user_id, cash_balance, available_balance, margin_balance,
        portfolio_value, total_equity, currency, created_at, updated_at
      ) VALUES (?, 0, 0, 0, 0, 0, 'USD', datetime('now'), datetime('now'))
    `).bind(userId).run();
    
    // Create initial analytics record
    await c.env.DB.prepare(`
      INSERT INTO client_analytics (
        user_id, total_deposits, total_withdrawals, total_trades,
        avg_trade_size, portfolio_value, profit_loss, activity_score,
        engagement_score, retention_score, overall_potential_score,
        last_calculated_at, created_at, updated_at
      ) VALUES (?, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50, datetime('now'), datetime('now'), datetime('now'))
    `).bind(userId).run();
    
    // Create session for auto-login
    const token = await createSession(c.env.DB, userId);
    
    // Set session cookie
    setCookie(c, 'session_token', token, {
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60, // 30 days
    });
    
    return c.json({
      success: true,
      message: 'Registration successful',
      user: {
        id: userId,
        email: data.email,
        role: 'client',
        first_name: data.first_name,
        last_name: data.last_name,
      }
    });
    
  } catch (error) {
    console.error('Registration error:', error);
    
    if (error instanceof z.ZodError) {
      return c.json({
        success: false,
        error: 'Invalid data provided',
        details: error.errors
      }, 400);
    }
    
    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Registration failed'
    }, 500);
  }
});

export default app;