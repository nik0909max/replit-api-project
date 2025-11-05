
CREATE TABLE client_positions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  asset_symbol TEXT NOT NULL,
  asset_type TEXT NOT NULL, -- stock, crypto, forex, commodity, ipo
  position_type TEXT NOT NULL DEFAULT 'long', -- long, short
  quantity REAL NOT NULL,
  average_price REAL NOT NULL,
  current_price REAL NOT NULL DEFAULT 0,
  market_value REAL NOT NULL DEFAULT 0,
  unrealized_pnl REAL NOT NULL DEFAULT 0,
  realized_pnl REAL NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'open', -- open, closed, partial
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE client_trades (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  asset_symbol TEXT NOT NULL,
  asset_type TEXT NOT NULL, -- stock, crypto, forex, commodity, ipo
  trade_type TEXT NOT NULL, -- buy, sell
  order_type TEXT NOT NULL DEFAULT 'market', -- market, limit, stop_loss
  quantity REAL NOT NULL,
  price REAL NOT NULL,
  total_amount REAL NOT NULL,
  fees REAL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, filled, cancelled, partial
  execution_price REAL,
  executed_quantity REAL DEFAULT 0,
  remaining_quantity REAL,
  filled_at TIMESTAMP,
  expires_at TIMESTAMP,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE client_balances (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL UNIQUE,
  cash_balance REAL NOT NULL DEFAULT 0,
  available_balance REAL NOT NULL DEFAULT 0,
  margin_balance REAL NOT NULL DEFAULT 0,
  portfolio_value REAL NOT NULL DEFAULT 0,
  total_equity REAL NOT NULL DEFAULT 0,
  currency TEXT DEFAULT 'USD',
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ipo_stocks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  company_name TEXT NOT NULL,
  stock_symbol TEXT NOT NULL UNIQUE,
  ipo_price REAL NOT NULL,
  current_price REAL,
  shares_offered INTEGER NOT NULL,
  market_cap REAL,
  industry TEXT,
  description TEXT,
  listing_date DATE,
  exchange TEXT,
  underwriters TEXT,
  price_range_low REAL,
  price_range_high REAL,
  status TEXT NOT NULL DEFAULT 'upcoming', -- upcoming, active, closed
  is_available_to_clients BOOLEAN DEFAULT TRUE,
  minimum_investment REAL DEFAULT 0,
  allocation_method TEXT DEFAULT 'fcfs', -- first come first serve, lottery, pro_rata
  prospectus_url TEXT,
  risk_factors TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE client_deposits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  amount REAL NOT NULL,
  currency TEXT DEFAULT 'USD',
  deposit_method TEXT NOT NULL, -- bank_transfer, crypto, card, wire
  transaction_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, completed, failed, cancelled
  processed_at TIMESTAMP,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
