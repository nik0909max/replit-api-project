
CREATE TABLE digital_assets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  asset_name TEXT NOT NULL,
  asset_symbol TEXT NOT NULL UNIQUE,
  asset_type TEXT NOT NULL,
  description TEXT,
  total_supply REAL NOT NULL,
  current_supply REAL DEFAULT 0,
  price_per_token REAL NOT NULL,
  minimum_investment REAL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft',
  compliance_framework TEXT,
  jurisdiction TEXT,
  issuer_id TEXT NOT NULL,
  metadata_url TEXT,
  contract_address TEXT,
  asset_backing TEXT,
  risk_rating TEXT,
  launch_date DATE,
  maturity_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE investor_profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  investor_type TEXT NOT NULL DEFAULT 'retail',
  accredited_status BOOLEAN DEFAULT FALSE,
  investment_limit REAL,
  risk_tolerance TEXT,
  investment_preferences TEXT,
  aml_status TEXT DEFAULT 'pending',
  tax_jurisdiction TEXT,
  portfolio_value REAL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE asset_holdings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  investor_id INTEGER NOT NULL,
  asset_id INTEGER NOT NULL,
  quantity REAL NOT NULL,
  purchase_price REAL NOT NULL,
  purchase_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status TEXT NOT NULL DEFAULT 'active',
  transaction_hash TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_digital_assets_symbol ON digital_assets(asset_symbol);
CREATE INDEX idx_digital_assets_issuer ON digital_assets(issuer_id);
CREATE INDEX idx_investor_profiles_user ON investor_profiles(user_id);
CREATE INDEX idx_asset_holdings_investor ON asset_holdings(investor_id);
CREATE INDEX idx_asset_holdings_asset ON asset_holdings(asset_id);
