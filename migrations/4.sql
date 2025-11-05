
CREATE TABLE asset_transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  transaction_type TEXT NOT NULL,
  asset_id INTEGER NOT NULL,
  from_investor_id INTEGER,
  to_investor_id INTEGER,
  quantity REAL NOT NULL,
  price_per_token REAL NOT NULL,
  total_amount REAL NOT NULL,
  transaction_fee REAL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  transaction_hash TEXT,
  block_number INTEGER,
  gas_used INTEGER,
  processed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE fundraising_campaigns (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  asset_id INTEGER NOT NULL,
  campaign_name TEXT NOT NULL,
  target_amount REAL NOT NULL,
  raised_amount REAL DEFAULT 0,
  minimum_investment REAL DEFAULT 0,
  maximum_investment REAL,
  start_date TIMESTAMP,
  end_date TIMESTAMP,
  campaign_status TEXT NOT NULL DEFAULT 'draft',
  investor_count INTEGER DEFAULT 0,
  campaign_description TEXT,
  marketing_materials_url TEXT,
  legal_documents_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE compliance_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_type TEXT NOT NULL,
  entity_id INTEGER NOT NULL,
  compliance_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  documentation_url TEXT,
  verified_by TEXT,
  verified_at TIMESTAMP,
  expiry_date TIMESTAMP,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_asset_transactions_asset ON asset_transactions(asset_id);
CREATE INDEX idx_asset_transactions_status ON asset_transactions(status);
CREATE INDEX idx_fundraising_campaigns_asset ON fundraising_campaigns(asset_id);
CREATE INDEX idx_compliance_records_entity ON compliance_records(entity_type, entity_id);
