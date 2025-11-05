
CREATE TABLE forex_pairs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pair_symbol TEXT NOT NULL UNIQUE,
  pair_name TEXT NOT NULL,
  base_currency TEXT NOT NULL,
  quote_currency TEXT NOT NULL,
  current_rate REAL NOT NULL,
  previous_close REAL,
  daily_change REAL DEFAULT 0,
  daily_change_percent REAL DEFAULT 0,
  spread REAL NOT NULL,
  minimum_trade_size REAL NOT NULL,
  maximum_leverage INTEGER DEFAULT 100,
  is_active BOOLEAN DEFAULT TRUE,
  is_hidden_from_clients BOOLEAN DEFAULT FALSE,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE commodities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  commodity_name TEXT NOT NULL,
  commodity_symbol TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  current_price REAL NOT NULL,
  previous_close REAL,
  daily_change REAL DEFAULT 0,
  daily_change_percent REAL DEFAULT 0,
  unit TEXT NOT NULL,
  minimum_trade_size REAL NOT NULL,
  contract_size REAL NOT NULL,
  margin_requirement REAL NOT NULL,
  trading_hours TEXT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  is_hidden_from_clients BOOLEAN DEFAULT FALSE,
  exchange TEXT NOT NULL,
  expiry_date DATE,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_forex_pairs_symbol ON forex_pairs(pair_symbol);
CREATE INDEX idx_commodities_symbol ON commodities(commodity_symbol);
CREATE INDEX idx_commodities_category ON commodities(category);
