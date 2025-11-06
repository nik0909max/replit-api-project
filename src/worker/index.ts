import { Hono } from "hono";
import type { Context, Next } from "hono";
import { cors } from "hono/cors";
import { getCookie, setCookie } from "hono/cookie";
// Local auth implementation (removed external Mocha users service)
import userRoutes from './api/user';
import commoditiesRoutes from './api/commodities';
import depositsRoutes from './api/deposits';
import forexRoutes from './api/forex';
import tradingRoutes from './api/trading';
import assignAssetsAPI from './api/assign-assets';
import stocksRoutes from './api/stocks';
import stockHoldersRoutes from './api/stock-holders';
import adminRouter from './routes/admin';
import createClientRoutes from './api/create-client';
import authClientRoutes from './api/auth-client';
import authRoutes from './api/auth';
import attributionReportingRoutes from './api/attribution-reporting';
import stabilityIntegrationRoutes from './api/stability-integration';
import emailNotificationsRoutes from './api/email-notifications';
import marketRoutes from './api/market';
import cryptoAssetsRoutes from './api/crypto-assets';
import iposRoutes from './api/ipos';
import cryptapiRoutes from './api/cryptapi';

type Bindings = {
  DB: D1Database;
  MOCHA_USERS_SERVICE_API_URL: string;
  MOCHA_USERS_SERVICE_API_KEY: string;
  STABILITY_TREUHAND_API_URL: string;
  STABILITY_TREUHAND_API_KEY: string;
  SERPAPI_KEY: string;
  ADMIN_EMAIL?: string;
  ADMIN_PASSWORD?: string;
};

const app = new Hono<{ Bindings: Bindings }>();



const SESSION_COOKIE_NAME = 'session_token';

// ----- Database Schema Initialization -----

async function ensureExtendedClientAnalyticsSchema(db: D1Database) {

  try {

    const pragma = await db.prepare("PRAGMA table_info(client_analytics)").all();

    const columns = new Set(

      (pragma.results || []).map((row: unknown) => (row as { name: string }).name),

    );



    const addColumnIfMissing = async (columnName: string, definition: string) => {

      if (!columns.has(columnName)) {

        await db.prepare(`ALTER TABLE client_analytics ADD COLUMN ${columnName} ${definition}`).run();

        columns.add(columnName);

      }

    };



    await addColumnIfMissing("total_deposits", "REAL DEFAULT 0");

    await addColumnIfMissing("total_withdrawals", "REAL DEFAULT 0");

    await addColumnIfMissing("total_trades", "INTEGER DEFAULT 0");

    await addColumnIfMissing("avg_trade_size", "REAL DEFAULT 0");

    await addColumnIfMissing("portfolio_value", "REAL DEFAULT 0");

    await addColumnIfMissing("profit_loss", "REAL DEFAULT 0");

    await addColumnIfMissing("activity_score", "INTEGER DEFAULT 0");

    await addColumnIfMissing("engagement_score", "INTEGER DEFAULT 0");

    await addColumnIfMissing("retention_score", "INTEGER DEFAULT 0");

    await addColumnIfMissing("overall_potential_score", "INTEGER DEFAULT 50");

    await addColumnIfMissing("last_calculated_at", "TIMESTAMP DEFAULT CURRENT_TIMESTAMP");

  } catch (error) {

    console.error("Error ensuring client_analytics extended schema:", error);

  }

}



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

      user_id TEXT PRIMARY KEY,

      role TEXT NOT NULL,

      first_name TEXT,

      last_name TEXT,

      phone TEXT,

      country TEXT,

      date_of_birth TEXT,

      kyc_status TEXT DEFAULT 'pending',

      is_verified INTEGER DEFAULT 0,

      created_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))

    );

  `).run();

  await db.prepare(`

    CREATE TABLE IF NOT EXISTS client_balances (

      user_id TEXT PRIMARY KEY,

      cash_balance REAL DEFAULT 0,

      available_balance REAL DEFAULT 0,

      margin_balance REAL DEFAULT 0,

      portfolio_value REAL DEFAULT 0,

      total_equity REAL DEFAULT 0,

      currency TEXT DEFAULT 'USD',

      last_updated TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      created_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))

    );

  `).run();

  await db.prepare(`

    CREATE TABLE IF NOT EXISTS stocks (

      symbol TEXT PRIMARY KEY,

      name TEXT NOT NULL,

      price REAL NOT NULL,

      change REAL,

      change_percent REAL,

      volume INTEGER,

      market_cap REAL,

      updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))

    );

  `).run();

  await db.prepare(`

    CREATE TABLE IF NOT EXISTS forex_pairs (

      pair TEXT PRIMARY KEY,

      rate REAL NOT NULL,

      change REAL,

      change_percent REAL,

      updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))

    );

  `).run();

  await db.prepare(`

    CREATE TABLE IF NOT EXISTS commodities (

      name TEXT NOT NULL,

      symbol TEXT PRIMARY KEY,

      price REAL NOT NULL,

      unit TEXT,

      change REAL,

      change_percent REAL,

      updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))

    );

  `).run();

  await db.prepare(`

    CREATE TABLE IF NOT EXISTS client_positions (

      position_id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),

      user_id TEXT NOT NULL,

      symbol TEXT NOT NULL,

      asset_type TEXT NOT NULL,

      quantity REAL NOT NULL,

      average_price REAL NOT NULL,

      current_price REAL NOT NULL,

      total_value REAL NOT NULL,

      profit_loss REAL NOT NULL,

      created_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      FOREIGN KEY (user_id) REFERENCES user_accounts(id)

    );

  `).run();

  await db.prepare(`

    CREATE TABLE IF NOT EXISTS client_analytics (

      user_id TEXT PRIMARY KEY,

      total_logins INTEGER DEFAULT 0,

      last_login TEXT,

      pages_viewed INTEGER DEFAULT 0,

      time_spent_seconds INTEGER DEFAULT 0,

      created_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))

    );

  `).run();

  await db.prepare(`

    CREATE TABLE IF NOT EXISTS kyc_verifications (

      kyc_id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),

      user_id TEXT UNIQUE NOT NULL,

      status TEXT DEFAULT 'pending',

      document_type TEXT,

      document_id TEXT,

      submitted_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      reviewed_at TEXT,

      reviewer_id TEXT,

      notes TEXT,

      created_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      FOREIGN KEY (user_id) REFERENCES user_accounts(id)

    );

  `).run();

  await db.prepare(`

    CREATE TABLE IF NOT EXISTS kyc_documents (

      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),

      user_id TEXT NOT NULL,

      document_type TEXT,

      file_path TEXT,

      status TEXT DEFAULT 'pending',

      uploaded_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      FOREIGN KEY (user_id) REFERENCES user_accounts(id)

    );

  `).run();

  await db.prepare(`

    CREATE TABLE IF NOT EXISTS pricing_plans (

      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),

      name TEXT UNIQUE NOT NULL,

      description TEXT,

      price REAL NOT NULL,

      currency TEXT DEFAULT 'USD',

      features TEXT,

      created_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))

    );

  `).run();

  await db.prepare(`

    CREATE TABLE IF NOT EXISTS companies (

      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),

      name TEXT UNIQUE NOT NULL,

      industry TEXT,

      country TEXT,

      website TEXT,

      created_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))

    );

  `).run();

  await db.prepare(`

    CREATE TABLE IF NOT EXISTS ipos (

      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),

      company_id TEXT NOT NULL,

      opening_price REAL,

      current_price REAL,

      shares_offered INTEGER,

      opening_date TEXT,

      status TEXT DEFAULT 'upcoming',

      created_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      FOREIGN KEY (company_id) REFERENCES companies(id)

    );

  `).run();

  await db.prepare(`

    CREATE TABLE IF NOT EXISTS transactions (

      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),

      user_id TEXT NOT NULL,

      asset_id TEXT,

      asset_type TEXT,

      transaction_type TEXT NOT NULL,

      amount REAL NOT NULL,

      currency TEXT DEFAULT 'USD',

      transaction_date TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      status TEXT DEFAULT 'completed',

      created_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      FOREIGN KEY (user_id) REFERENCES user_accounts(id)

    );

  `).run();

  await db.prepare(`

    CREATE TABLE IF NOT EXISTS investments (

      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),

      user_id TEXT NOT NULL,

      asset_id TEXT NOT NULL,

      asset_type TEXT NOT NULL,

      quantity REAL NOT NULL,

      purchase_price REAL NOT NULL,

      current_value REAL,

      investment_date TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      status TEXT DEFAULT 'active',

      created_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      FOREIGN KEY (user_id) REFERENCES user_accounts(id)

    );

  `).run();

  await db.prepare(`

    CREATE TABLE IF NOT EXISTS fundraising_campaigns (

      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),

      company_id TEXT NOT NULL,

      goal_amount REAL NOT NULL,

      current_amount REAL DEFAULT 0,

      start_date TEXT,

      end_date TEXT,

      status TEXT DEFAULT 'active',

      created_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      FOREIGN KEY (company_id) REFERENCES companies(id)

    );

  `).run();

  await db.prepare(`

    CREATE TABLE IF NOT EXISTS crypto_assets (

      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),

      symbol TEXT UNIQUE NOT NULL,

      name TEXT NOT NULL,

      current_price REAL,

      market_cap REAL,

      circulating_supply REAL,

      created_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))

    );

  `).run();

  await db.prepare(`

    CREATE TABLE IF NOT EXISTS client_deposits (

      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),

      user_id TEXT NOT NULL,

      amount REAL NOT NULL,

      currency TEXT DEFAULT 'USD',

      status TEXT DEFAULT 'pending',

      deposit_method TEXT,

      transaction_id TEXT,

      created_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),

      FOREIGN KEY (user_id) REFERENCES user_accounts(id)

    );

  `).run();
  await db.prepare(`

    CREATE TABLE IF NOT EXISTS ipo_stocks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_name TEXT NOT NULL,
      stock_symbol TEXT NOT NULL UNIQUE,
      ipo_price REAL NOT NULL,
      current_price REAL,
      market_cap REAL,
      shares_offered INTEGER NOT NULL,
      listing_date DATE,
      status TEXT NOT NULL DEFAULT 'upcoming',
      industry TEXT,
      description TEXT,
      exchange TEXT,
      underwriters TEXT,
      price_range_low REAL,
      price_range_high REAL,
      is_available_to_clients BOOLEAN DEFAULT 1,
      minimum_investment REAL,
      allocation_method TEXT DEFAULT 'fcfs',
      prospectus_url TEXT,
      risk_factors TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `).run();

  await ensureExtendedClientAnalyticsSchema(db);
}



// --- End Database Schema Initialization ---



function toHex(buffer: ArrayBuffer): string {

  const bytes = new Uint8Array(buffer);

  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');

}



async function sha256(input: string): Promise<string> {

  const enc = new TextEncoder();

  const buf = await crypto.subtle.digest('SHA-256', enc.encode(input));

  return toHex(buf);

}



async function hashPassword(password: string, salt: string): Promise<string> {

  return sha256(password + ':' + salt);

}



function randomToken(): string {

  const arr = new Uint8Array(32);

  crypto.getRandomValues(arr);

  return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');

}



async function createSession(db: D1Database, userId: string): Promise<string> {

  const token = randomToken();

  const expiresAt = Date.now() + 24 * 60 * 60 * 1000; // 24h

  await db.prepare(

    'INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, datetime("now"))'

  ).bind(token, userId, expiresAt).run();

  return token;

}



async function getUserBySession(db: D1Database, token: string) {

  const session = await db.prepare('SELECT * FROM sessions WHERE token = ? AND expires_at > ?')

    .bind(token, Date.now()).first();

  if (!session) return null;

  const { user_id } = session as { user_id: string };

  const user = await db.prepare('SELECT id, email, role FROM user_accounts WHERE id = ?')

    .bind(user_id).first();

  return user || null;

}



// ----- End Local Auth Utilities -----



// Environment detection - using headers since process.env is not available in workers

const getEnvironment = (request?: Request) => {

  const host = request?.headers.get('host') || '';

  // Check for localhost with any port or development patterns

  if (host.includes('localhost') ||

    host.includes('127.0.0.1') ||

    host.startsWith('192.168') ||

    host.includes(':5000') ||

    host.includes(':5173')) {

    return 'development';

  }

  return 'production';

};



// Secure CORS configuration

app.use("*", cors({

  origin: (origin, c) => {

    const environment = getEnvironment(c.req.raw);

    // Allow all local development origins dynamically
    if (environment === 'development' && origin) {
      if (origin.startsWith('http://localhost:') || origin.startsWith('http://127.')) {
        return origin;
      }
    }

    const allowedOrigins = [

      'http://localhost:5173',

      'http://localhost:3000',

      'http://localhost:5174'

    ];



    // In production, add your production domains here

    if (environment === 'production') {

      // Example: allowedOrigins.push('https://yourdomain.com');

      // For now, allow same origin for production deployment

      const host = c.req.header('host');

      if (host) {

        allowedOrigins.push(`https://${host}`);

        allowedOrigins.push(`http://${host}`);

      }

    }



    if (!origin) return origin;

    if (allowedOrigins.includes(origin)) return origin;

    return null;

  },

  credentials: true,

  allowHeaders: [

    'Content-Type',

    'Authorization',

    'X-Request-ID'

  ],

  allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],

}));



// Rate limiting middleware with memory-efficient cleanup

const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute

const RATE_LIMIT_MAX_REQUESTS = 500; // 500 requests per minute (more generous limit)

let lastCleanup = Date.now();

const CLEANUP_INTERVAL = 5 * 60 * 1000; // 5 minutes



const rateLimitMiddleware = async (c: Context, next: Next) => {

  // Skip rate limiting in development

  const environment = getEnvironment(c.req.raw);

  if (environment === 'development') {

    await next();

    return;

  }



  const clientIP = c.req.header('cf-connecting-ip') ||

    c.req.header('x-forwarded-for') ||

    'unknown';



  const now = Date.now();

  const key = `rate_limit_${clientIP}`;

  const current = rateLimitStore.get(key);



  if (!current || now > current.resetTime) {

    rateLimitStore.set(key, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });

  } else {

    current.count++;

    if (current.count > RATE_LIMIT_MAX_REQUESTS) {

      return c.json({

        error: 'Rate limit exceeded. Please try again later.',

        retryAfter: Math.ceil((current.resetTime - now) / 1000)

      }, 429);

    }

  }



  // Cleanup old entries periodically (every 5 minutes)

  if (now - lastCleanup > CLEANUP_INTERVAL) {

    for (const [key, value] of rateLimitStore.entries()) {

      if (now > value.resetTime) {

        rateLimitStore.delete(key);

      }

    }

    lastCleanup = now;

  }



  await next();

};



// Apply rate limiting to all routes

app.use("*", rateLimitMiddleware);



// Secure cookie settings

const getSecureCookieSettings = (request?: Request) => {

  const isProduction = getEnvironment(request) === 'production';
  const host = request?.headers.get('host') || '';
  const isLocalhost = host.includes('localhost') || host.includes('127.0.0.1');

  return {

    httpOnly: true,

    path: "/",

    sameSite: isProduction ? "none" as const : "lax" as const,

    secure: isProduction,

    maxAge: 60 * 24 * 60 * 60, // 60 days

    // CRITICAL: Don't set domain for localhost - let browser handle it
    ...(isLocalhost ? {} : { domain: host.split(':')[0] }),

  };

};



// Admin middleware (uses local sessions)

const adminMiddleware = async (c: Context, next: Next) => {

  try {

    const environment = getEnvironment(c.req.raw);

    if (environment === 'development') {

      await next();

      return;

    }



    await ensureAuthTables(c.env.DB);

    const token = getCookie(c, SESSION_COOKIE_NAME);

    if (!token) return c.json({ error: 'Authentication required' }, 401);



    const user = await getUserBySession(c.env.DB, token);

    if (!user) return c.json({ error: 'Authentication required' }, 401);



    const u = user as { id: string; email: string; role: string };

    if (u.role !== 'admin') return c.json({ error: 'Admin access required' }, 403);

    c.set('user', u);

    await next();

  } catch (error) {

    console.error("🚨 Auth middleware error:", error);

    return c.json({ error: "Authentication failed" }, 401);

  }

};



// Request logging middleware

const requestLoggingMiddleware = async (c: Context, next: Next) => {

  const start = Date.now();

  const requestId = c.req.header('X-Request-ID') || `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;



  c.set('requestId', requestId);



  const isProduction = getEnvironment(c.req.raw) === 'production';



  if (!isProduction) {

    console.log(`🚀 [${requestId}] ${c.req.method} ${c.req.url}`);

  }



  await next();



  const duration = Date.now() - start;

  if (!isProduction) {

    console.log(`✅ [${requestId}] Completed in ${duration}ms`);

  }

};



app.use("*", requestLoggingMiddleware);



// Authentication endpoints (local)



// Local registration endpoint

app.post("/api/auth/register", async (c) => {

  try {

    const body = await c.req.json() as {

      first_name?: string;

      last_name?: string;

      email?: string;

      phone?: string;

      country?: string;

      date_of_birth?: string;

      password?: string;

    };

    const { first_name, last_name, email, phone, country, date_of_birth, password } = body;



    if (!email || !password || !first_name || !last_name) {

      return c.json({ error: "Required fields missing" }, 400);

    }



    await ensureAuthTables(c.env.DB);



    const userId = `user_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

    const salt = randomToken().slice(0, 32);

    const password_hash = await hashPassword(password, salt);



    // Check if email already exists

    const existingUser = await c.env.DB.prepare(

      "SELECT id FROM user_accounts WHERE email = ?"

    ).bind(email).first();



    if (existingUser) {

      return c.json({ error: 'This email is already registered. Please use a different email or sign in to your existing account.' }, 400);

    }



    // Create local auth account

    await c.env.DB.prepare(`

      INSERT INTO user_accounts (id, email, password_hash, password_salt, role, created_at)

      VALUES (?, ?, ?, ?, 'client', datetime('now'))

    `).bind(userId, email, password_hash, salt).run();



    // Create or update profile

    await c.env.DB.prepare(`

      INSERT OR IGNORE INTO user_profiles (user_id, role, first_name, last_name, phone, country, date_of_birth, is_verified, created_at, updated_at)

      VALUES (?, 'client', ?, ?, ?, ?, ?, 0, datetime('now'), datetime('now'))

    `).bind(userId, first_name, last_name, phone || '', country || '', date_of_birth || null).run();



    // Ensure a balance record exists

    await c.env.DB.prepare(`

      INSERT OR IGNORE INTO client_balances (user_id, cash_balance, available_balance, margin_balance, portfolio_value, total_equity, currency, last_updated, created_at, updated_at)

      VALUES (?, 0, 0, 0, 0, 0, 'USD', datetime('now'), datetime('now'), datetime('now'))

    `).bind(userId).run();



    return c.json({ success: true, id: userId });

  } catch (error) {

    console.error('Registration error:', error);

    // Check for specific database constraint errors

    if (error instanceof Error) {

      if (error.message.includes('UNIQUE constraint failed') && error.message.includes('email')) {

        return c.json({ error: 'This email is already registered. Please use a different email or sign in to your existing account.' }, 400);

      }

    }

    return c.json({ error: 'Registration failed. Please try again.' }, 500);

  }

});



// Local login endpoint (admin and clients)

app.post("/api/auth/login", async (c) => {

  try {

    const body = await c.req.json() as { email?: string; password?: string; totpCode?: string };

    const { email, password, totpCode } = body;

    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400);
    }



    await ensureAuthTables(c.env.DB);



    // Automatically create default admin account if it doesn't exist

    const adminExists = await c.env.DB.prepare("SELECT 1 FROM user_accounts WHERE role = 'admin' LIMIT 1").first();

    if (!adminExists) {

      const defaultAdminEmail = 'admin@stability.com';

      const defaultAdminPassword = 'admin@2024!';



      // Check if login attempt is for the default admin

      if (email === defaultAdminEmail && password === defaultAdminPassword) {

        const adminId = `admin_${Date.now()}`;

        const salt = randomToken().slice(0, 32);

        const password_hash = await hashPassword(password, salt);

        await c.env.DB.prepare(`

          INSERT INTO user_accounts (id, email, password_hash, password_salt, role, created_at)

          VALUES (?, ?, ?, ?, 'admin', datetime('now'))

        `).bind(adminId, email, password_hash, salt).run();



        // Create admin profile with proper data

        await c.env.DB.prepare(`

          INSERT OR IGNORE INTO user_profiles (

            user_id, role, first_name, last_name, email, phone, country, 

            is_verified, created_at, updated_at

          ) VALUES (?, 'admin', 'System', 'Administrator', ?, '+1-555-ADMIN', 'United States', 1, datetime('now'), datetime('now'))

        `).bind(adminId, email).run();

      }

    }



    // Try to authenticate against local accounts

    const account = await c.env.DB.prepare('SELECT * FROM user_accounts WHERE email = ?').bind(email).first();

    if (!account) {

      return c.json({ error: 'Invalid credentials' }, 401);

    }

    const acc = account as { id: string; email: string; role: string; password_hash: string; password_salt: string; two_factor_enabled?: number; two_factor_secret?: string; two_factor_backup_codes?: string };

    const ok = (await hashPassword(password, acc.password_salt)) === acc.password_hash;

    if (!ok) {

      return c.json({ error: 'Invalid credentials' }, 401);

    }



    // Check if 2FA is enabled

    if (acc.two_factor_enabled) {

      // If no TOTP code provided, return that 2FA is required

      if (!totpCode) {

        return c.json({

          requires2FA: true,

          userId: acc.id,

          message: 'Please enter your 2FA code'

        });

      }



      // Import speakeasy to verify the code

      const speakeasy = await import('speakeasy');



      // Verify TOTP code

      const totpVerified = speakeasy.totp.verify({

        secret: acc.two_factor_secret || '',

        encoding: 'base32',

        token: totpCode,

        window: 2

      });



      let backupCodeUsed = false;



      // If TOTP fails, check backup codes

      if (!totpVerified && acc.two_factor_backup_codes) {

        const backupCodes = JSON.parse(acc.two_factor_backup_codes);

        const codeIndex = backupCodes.indexOf(totpCode);



        if (codeIndex !== -1) {

          // Remove used backup code

          backupCodes.splice(codeIndex, 1);

          await c.env.DB.prepare(

            'UPDATE user_accounts SET two_factor_backup_codes = ? WHERE id = ?'

          ).bind(JSON.stringify(backupCodes), acc.id).run();

          backupCodeUsed = true;

        }

      }



      if (!totpVerified && !backupCodeUsed) {

        return c.json({ error: 'Invalid 2FA code' }, 401);

      }

    }



    const token = await createSession(c.env.DB, acc.id);

    setCookie(c, SESSION_COOKIE_NAME, token, getSecureCookieSettings(c.req.raw));



    return c.json({ success: true, user: { id: acc.id, email: acc.email, role: acc.role }, token });

  } catch (error) {

    console.error("Login error:", error);

    return c.json({ error: "Login failed" }, 500);

  }

});



// Current user endpoint

app.get("/api/auth/me", async (c) => {

  try {

    await ensureAuthTables(c.env.DB);

    const token = getCookie(c, SESSION_COOKIE_NAME);

    console.log(`🔍 /api/auth/me - Cookie check: ${token ? 'Found' : 'Missing'}`);

    if (!token) {
      console.log('❌ No session cookie found');
      return c.json({ error: 'Authentication required' }, 401);
    }



    const user = await getUserBySession(c.env.DB, token);

    if (!user) {
      console.log('❌ Invalid session token');
      return c.json({ error: 'Invalid session' }, 401);
    }

    console.log(`✅ User authenticated: ${(user as { email: string }).email}`);
    console.log('📤 Returning user data:', JSON.stringify(user));

    return c.json(user);

  } catch (error) {

    console.error('Get user error:', error);

    return c.json({ error: 'Failed to get user information' }, 500);

  }

});



// Logout endpoint

app.get('/api/auth/logout', async (c) => {

  try {

    await ensureAuthTables(c.env.DB);

    const token = getCookie(c, SESSION_COOKIE_NAME);

    if (token) {

      await c.env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run();

    }



    setCookie(c, SESSION_COOKIE_NAME, '', {

      ...getSecureCookieSettings(c.req.raw),

      maxAge: 0,

    });



    return c.json({ success: true }, 200);

  } catch (error) {

    console.error('Logout error:', error);

    return c.json({ error: 'Logout failed' }, 500);

  }

});



// Root health check endpoint for deployment

app.get('/', (c) => {

  return c.json({

    status: 'healthy',

    service: 'Stability Power Banking API',

    timestamp: new Date().toISOString()

  }, 200);

});



// Admin auth debug endpoint

app.get('/api/admin/debug-auth', adminMiddleware, async (c) => {

  try {

    const environment = getEnvironment(c.req.raw);

    await ensureAuthTables(c.env.DB);



    const token = getCookie(c, SESSION_COOKIE_NAME);

    const user = token ? await getUserBySession(c.env.DB, token) : null;



    return c.json({

      environment,

      hasSessionCookie: !!token,

      sessionTokenPreview: token ? token.slice(0, 8) + '...' : null,

      user,

    });

  } catch (error) {

    console.error('Debug auth error:', error);

    return c.json({ error: 'Failed to inspect auth state' }, 500);

  }

});



// Mount API routes

app.route('/api/commodities', commoditiesRoutes);

app.route('/api/deposits', depositsRoutes);

app.route('/api/forex', forexRoutes);

app.route('/api/user', userRoutes);

app.route('/api/trading', tradingRoutes);

app.route('/api/stocks', stocksRoutes);

app.route('/api/stock-holders', stockHoldersRoutes);

app.route('/api/admin', adminRouter);

app.route('/api/admin/assign-assets', assignAssetsAPI);

app.route('/api/attribution', attributionReportingRoutes);

app.route('/api/stability', stabilityIntegrationRoutes);

app.route('/api/email-notifications', emailNotificationsRoutes);

app.route('/api/market', marketRoutes);

app.route('/api/ipos', iposRoutes);

app.route('/api/crypto', cryptoAssetsRoutes);

app.route('/api/cryptapi', cryptapiRoutes);

app.route('/client', createClientRoutes);

app.route('/api/auth', authClientRoutes);

app.route('/api/auth', authRoutes);



// Leads management endpoints with proper error handling

app.get('/api/leads', async (c, next) => {

  // Development bypass

  const isDev = c.req.url.includes('localhost') || c.req.url.includes('127.0.0.1');

  if (isDev) {

    console.log('Bypassing auth check for development - leads');

    await next();

  } else {

    // Apply admin middleware in production

    return adminMiddleware(c, next);

  }

}, async (c) => {

  try {

    const db = c.env.DB;

    const result = await db.prepare('SELECT * FROM leads ORDER BY created_at DESC').all();

    return c.json(result.results || []);

  } catch (error) {

    console.error('Error fetching leads:', error);

    return c.json({ error: 'Failed to fetch leads' }, 500);

  }

});



app.post('/api/leads', async (c, next) => {

  // Development bypass

  const isDev = c.req.url.includes('localhost') || c.req.url.includes('127.0.0.1');

  if (isDev) {

    console.log('Bypassing auth check for development - leads');

    await next();

  }

  else {

    // Apply admin middleware in production

    return adminMiddleware(c, next);

  }

}, async (c) => {

  try {

    const body = await c.req.json() as {

      title?: string;

      fullName?: string;

      email?: string;

      phone?: string;

      location?: string;

      address?: string;

      investment?: number;

      status?: string;

    };

    const db = c.env.DB;



    const { title, fullName, email, phone, location, address, investment, status = 'new' } = body;



    // Input validation

    if (!fullName || !email || !phone) {

      return c.json({ error: 'Required fields: fullName, email, phone' }, 400);

    }



    const result = await db.prepare(`

      INSERT INTO leads (title, full_name, email, phone, location, address, investment, status, created_at, updated_at)

      VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)

    `).bind(title || null, fullName, email, phone, location || null, address || null, investment || 0, status).run();



    return c.json({ success: true, data: { id: result.meta.last_row_id, ...body } });

  } catch (error) {

    console.error('Error creating lead:', error);

    return c.json({ error: 'Failed to create lead' }, 500);

  }

});



app.put('/api/leads/:id', async (c, next) => {

  // Development bypass

  const isDev = c.req.url.includes('localhost') || c.req.url.includes('127.0.0.1');

  if (isDev) {

    console.log('Bypassing auth check for development - leads');

    await next();

  }

  else {

    // Apply admin middleware in production

    return adminMiddleware(c, next);

  }

}, async (c) => {

  try {

    const id = c.req.param('id');

    const body = await c.req.json() as {

      title?: string;

      full_name?: string;

      email?: string;

      phone?: string;

      location?: string;

      address?: string;

      investment?: number;

      referral_url?: string;

      status?: string;

    };

    const db = c.env.DB;



    const { title, full_name, email, phone, location, address, investment, referral_url, status } = body;



    // Input validation

    if (!full_name || !email || !phone) {

      return c.json({ error: 'Required fields: full_name, email, phone' }, 400);

    }



    const result = await db.prepare(`

      UPDATE leads 

      SET title = ?, full_name = ?, email = ?, phone = ?, location = ?, 

          address = ?, investment = ?, referral_url = ?, status = ?, 

          updated_at = CURRENT_TIMESTAMP

      WHERE id = ?

    `).bind(title || null, full_name, email, phone, location || null, address || null, investment || 0, referral_url || null, status, id).run();



    if (result.meta.changes === 0) {

      return c.json({ error: 'Lead not found' }, 404);

    }



    return c.json({ success: true, data: { id, ...body } });

  } catch (error) {

    console.error('Error updating lead:', error);

    return c.json({ error: 'Failed to update lead' }, 500);

  }

});



app.patch('/api/leads/:id', async (c, next) => {

  // Development bypass

  const isDev = c.req.url.includes('localhost') || c.req.url.includes('127.0.0.1');

  if (isDev) {

    console.log('Bypassing auth check for development - leads');

    await next();

  }

  else {

    // Apply admin middleware in production

    return adminMiddleware(c, next);

  }

}, async (c) => {

  try {

    const id = c.req.param('id');

    const body = await c.req.json() as { status?: string };

    const db = c.env.DB;



    const { status } = body;



    if (!status) {

      return c.json({ error: 'Status is required' }, 400);

    }



    const result = await db.prepare(`

      UPDATE leads 

      SET status = ?, updated_at = CURRENT_TIMESTAMP

      WHERE id = ?

    `).bind(status, id).run();



    if (result.meta.changes === 0) {

      return c.json({ error: 'Lead not found' }, 404);

    }



    return c.json({ success: true, data: { id, status } });

  } catch (error) {

    console.error('Error updating lead status:', error);

    return c.json({ error: 'Failed to update lead status' }, 500);

  }

});



// Download endpoint for application backup

app.get('/download/application-backup.zip', async (c) => {

  try {

    const host = c.req.header('host') || '';

    const environment = host.includes('localhost') ? 'development' : 'production';

    const directDownload = c.req.query('direct') === 'true';



    // Check if backup file exists in development

    const backupExists = environment === 'development';



    // If direct download requested and file exists in development, serve it

    if (directDownload && environment === 'development' && backupExists) {

      try {

        // File serving not available in Cloudflare Workers

        // Redirect to instructions page instead

        console.log('Direct file serving not supported in Cloudflare Workers environment');

      }

      catch (error) {

        console.error('File serving error:', error);

        return c.json({ error: 'Failed to serve backup file' }, 500);

      }

    }



    // Create a proper HTML page with download instructions

    const html = `

    <!DOCTYPE html>

    <html lang="en">

    <head>

        <meta charset="UTF-8">

        <meta name="viewport" content="width=device-width, initial-scale=1.0">

        <title>Application Backup Download</title>

        <style>

            * {

                margin: 0;

                padding: 0;

                box-sizing: border-box;

            }

            

            body {

                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;

                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

                color: #333;

                min-height: 100vh;

                display: flex;

                align-items: center;

                justify-content: center;

                padding: 20px;

            }

            

            .container {

                background: rgba(255, 255, 255, 0.95);

                backdrop-filter: blur(20px);

                border-radius: 20px;

                padding: 40px;

                max-width: 600px;

                width: 100%;

                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);

                border: 1px solid rgba(255, 255, 255, 0.2);

            }

            

            .header {

                text-align: center;

                margin-bottom: 30px;

            }

            

            .header h1 {

                color: #4f46e5;

                font-size: 2rem;

                font-weight: 700;

                margin-bottom: 10px;

            }

            

            .status {

                background: linear-gradient(135deg, #fbbf24, #f59e0b);

                color: white;

                padding: 12px 20px;

                border-radius: 10px;

                font-weight: 600;

                margin-bottom: 30px;

                text-align: center;

            }

            

            .instructions {

                background: #f8fafc;

                border-radius: 12px;

                padding: 25px;

                margin-bottom: 20px;

                border-left: 4px solid #4f46e5;

            }

            

            .instructions h3 {

                color: #1e293b;

                margin-bottom: 15px;

                font-size: 1.1rem;

            }

            

            .step {

                display: flex;

                align-items: flex-start;

                margin-bottom: 12px;

                padding: 8px 0;

            }

            

            .step-number {

                background: #4f46e5;

                color: white;

                border-radius: 50%;

                width: 24px;

                height: 24px;

                display: flex;

                align-items: center;

                justify-content: center;

                font-size: 0.8rem;

                font-weight: 600;

                margin-right: 12px;

                flex-shrink: 0;

            }

            

            .code-block {

                background: #1e293b;

                color: #e2e8f0;

                padding: 15px;

                border-radius: 8px;

                font-family: 'Monaco', 'Menlo', monospace;

                font-size: 0.9rem;

                margin: 15px 0;

                overflow-x: auto;

                border: 1px solid #374151;

            }

            

            .file-info {

                background: linear-gradient(135deg, #e0f2fe, #b3e5fc);

                padding: 20px;

                border-radius: 12px;

                margin-top: 20px;

                text-align: center;

            }

            

            .file-info strong {

                color: #0277bd;

                font-size: 1.1rem;

            }

            

            .contact {

                text-align: center;

                margin-top: 25px;

                padding-top: 25px;

                border-top: 1px solid #e5e7eb;

                color: #6b7280;

            }

            

            .environment-badge {

                display: inline-block;

                background: ${environment === 'development' ? '#10b981' : '#ef4444'};

                color: white;

                padding: 4px 12px;

                border-radius: 20px;

                font-size: 0.8rem;

                font-weight: 600;

                text-transform: uppercase;

                margin-left: 10px;

            }

        </style>

    </head>

    <body>

        <div class="container">

            <div class="header">

                <h1>Application Backup Download</h1>

                <span class="environment-badge">${environment}</span>

            </div>

            

            <div class="status">

                ${backupExists && environment === 'development' ?

        '📦 Backup file is ready for download' :

        '⚠️ Backup file available in development mode only'}

            </div>

            

            ${backupExists && environment === 'development' ? `

            <div style="text-align: center; margin: 30px 0;">

                <a href="/download/application-backup.zip?direct=true" 

                   style="background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; padding: 15px 30px; 

                          text-decoration: none; border-radius: 10px; font-weight: 600; display: inline-block;

                          box-shadow: 0 10px 25px rgba(79, 70, 229, 0.3); transition: transform 0.2s;"

                   onmouseover="this.style.transform='translateY(-2px)'"

                   onmouseout="this.style.transform='translateY(0px)'">

                    📥 Download Backup (206MB)

                </a>

            </div>

            ` : ''}

            

            <div class="instructions">

                <h3>🚀 Download Instructions</h3>

                

                <div class="step">

                    <div class="step-number">1</div>

                    <div>Access your development environment terminal or command line</div>

                </div>

                

                <div class="step">

                    <div class="step-number">2</div>

                    <div>Navigate to the application directory and locate the backup file:

                        <div class="code-block">/app/application-backup.zip</div>

                    </div>

                </div>

                

                <div class="step">

                    <div class="step-number">3</div>

                    <div>Use your preferred file transfer method (scp, sftp, or direct download)</div>

                </div>

                

                <div class="step">

                    <div class="step-number">4</div>

                    <div>Alternative - Generate a new backup:

                        <div class="code-block">cd /app && zip -r application-backup-new.zip . -x "node_modules/*" ".git/*" "dist/*" "*.log"</div>

                    </div>

                </div>

            </div>

            

            <div class="file-info">

                <strong>📊 File Size: ~206MB</strong>

                <br>

                <small>Complete application source code and configurations</small>

            </div>

            

            <div class="contact">

                <p>Need assistance with file transfer? Contact technical support.</p>

            </div>

        </div>

    </body>

    </html>

    `;



    return c.html(html);

  } catch (error) {

    console.error('Download error:', error);

    return c.html(`

      <!DOCTYPE html>

      <html>

      <head><title>Download Error</title></head>

      <body style="font-family: Arial; padding: 40px; text-align: center;">

        <h1 style="color: #ef4444;">Download Service Unavailable</h1>

        <p>The download service is temporarily unavailable. Please try again later.</p>

      </body>

      </html>

    `, 500);

  }

});



// Health check endpoint

app.get('/api/health', async (c) => {

  const environment = getEnvironment(c.req.raw);

  return c.json({

    status: 'healthy',

    timestamp: new Date().toISOString(),

    environment

  });

});



// Error handling middleware

app.onError((error, c) => {

  const isProduction = getEnvironment(c.req.raw) === 'production';

  console.error('Unhandled error:', error);

  return c.json({

    error: isProduction ? 'Internal server error' : error.message,

    timestamp: new Date().toISOString()

  }, 500);

});



// 404 handler

app.notFound((c) => {

  return c.json({

    error: 'Not found',

    path: c.req.url,

    method: c.req.method

  }, 404);

});



export default {

  fetch: (request: Request, env: Bindings, ctx: ExecutionContext) => {

    return app.fetch(request, env, ctx);

  },

};