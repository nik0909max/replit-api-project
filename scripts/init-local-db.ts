// Initialize local D1 database tables for development
// This script creates the necessary tables for authentication

const initSQL = `
-- User accounts table
CREATE TABLE IF NOT EXISTS user_accounts (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  role TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- Sessions table  
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL
);

-- User profiles table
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

-- Client balances table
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

-- Stocks table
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

-- Forex pairs table
CREATE TABLE IF NOT EXISTS forex_pairs (
  pair TEXT PRIMARY KEY,
  rate REAL NOT NULL,
  change REAL,
  change_percent REAL,
  updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))
);

-- Commodities table
CREATE TABLE IF NOT EXISTS commodities (
  name TEXT NOT NULL,
  symbol TEXT PRIMARY KEY,
  price REAL NOT NULL,
  unit TEXT,
  change REAL,
  change_percent REAL,
  updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))
);

-- Client positions table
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

-- Leads table
CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  title TEXT,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  location TEXT,
  investment REAL,
  status TEXT DEFAULT 'new',
  created_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),
  updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))
);

-- Additional tables for client analytics, KYC verifications, etc.
CREATE TABLE IF NOT EXISTS client_analytics (
  user_id TEXT PRIMARY KEY,
  total_logins INTEGER DEFAULT 0,
  last_login TEXT,
  pages_viewed INTEGER DEFAULT 0,
  time_spent_seconds INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),
  updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))
);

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

CREATE TABLE IF NOT EXISTS companies (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  name TEXT UNIQUE NOT NULL,
  industry TEXT,
  country TEXT,
  website TEXT,
  created_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),
  updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))
);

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

`

console.log('Database initialization SQL:');
console.log(initSQL);
console.log('\nNote: The @cloudflare/vite-plugin should handle database initialization automatically during development.');
console.log('If authentication is not working, check that the Vite dev server is running with "npm run dev"');
