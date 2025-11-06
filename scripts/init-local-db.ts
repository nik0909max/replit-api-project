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
  is_verified INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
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
  last_updated TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
`;

console.log('Database initialization SQL:');
console.log(initSQL);
console.log('\nNote: The @cloudflare/vite-plugin should handle database initialization automatically during development.');
console.log('If authentication is not working, check that the Vite dev server is running with "npm run dev"');