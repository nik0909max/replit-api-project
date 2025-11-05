
-- Enhanced user management
ALTER TABLE user_profiles ADD COLUMN risk_score INTEGER DEFAULT 50;
ALTER TABLE user_profiles ADD COLUMN last_activity_date TIMESTAMP;
ALTER TABLE user_profiles ADD COLUMN account_status TEXT DEFAULT 'active';
ALTER TABLE user_profiles ADD COLUMN notes TEXT;
ALTER TABLE user_profiles ADD COLUMN assigned_to TEXT;

-- Crypto funding management
CREATE TABLE crypto_funding (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  funding_name TEXT NOT NULL,
  crypto_symbol TEXT NOT NULL,
  funding_type TEXT NOT NULL DEFAULT 'investment',
  total_amount REAL NOT NULL,
  current_amount REAL DEFAULT 0,
  target_amount REAL NOT NULL,
  price_per_unit REAL NOT NULL,
  minimum_investment REAL DEFAULT 0,
  maximum_investment REAL,
  apy_rate REAL DEFAULT 0,
  lock_period_days INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  description TEXT,
  risk_level TEXT DEFAULT 'medium',
  start_date TIMESTAMP,
  end_date TIMESTAMP,
  created_by TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pricing management
CREATE TABLE pricing_plans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  plan_name TEXT NOT NULL,
  plan_type TEXT NOT NULL DEFAULT 'subscription',
  base_price REAL NOT NULL,
  currency TEXT DEFAULT 'USD',
  billing_period TEXT DEFAULT 'monthly',
  features TEXT,
  max_users INTEGER,
  max_transactions INTEGER,
  trading_fee_percentage REAL DEFAULT 0,
  withdrawal_fee REAL DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Client scoring and analytics
CREATE TABLE client_analytics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  total_deposits REAL DEFAULT 0,
  total_withdrawals REAL DEFAULT 0,
  total_trades INTEGER DEFAULT 0,
  avg_trade_size REAL DEFAULT 0,
  portfolio_value REAL DEFAULT 0,
  profit_loss REAL DEFAULT 0,
  activity_score INTEGER DEFAULT 0,
  engagement_score INTEGER DEFAULT 0,
  retention_score INTEGER DEFAULT 0,
  overall_potential_score INTEGER DEFAULT 50,
  last_calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admin actions log
CREATE TABLE admin_actions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_user_id TEXT NOT NULL,
  action_type TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  action_description TEXT,
  old_values TEXT,
  new_values TEXT,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- System settings
CREATE TABLE system_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  setting_key TEXT NOT NULL UNIQUE,
  setting_value TEXT,
  setting_type TEXT DEFAULT 'string',
  description TEXT,
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default pricing plans
INSERT INTO pricing_plans (plan_name, plan_type, base_price, currency, billing_period, features, max_users, trading_fee_percentage, is_active, is_featured) VALUES 
('Basic', 'subscription', 29.99, 'USD', 'monthly', 'Basic trading features, Market data, Email support', 1, 0.5, TRUE, FALSE),
('Professional', 'subscription', 99.99, 'USD', 'monthly', 'Advanced trading, Real-time data, Priority support, Analytics', 1, 0.25, TRUE, TRUE),
('Enterprise', 'subscription', 299.99, 'USD', 'monthly', 'Full features, Multiple users, API access, Dedicated support', 10, 0.1, TRUE, FALSE);

-- Insert default system settings
INSERT INTO system_settings (setting_key, setting_value, setting_type, description, is_public) VALUES 
('low_potential_threshold', '30', 'integer', 'Score threshold below which clients are considered low potential', FALSE),
('max_inactive_days', '90', 'integer', 'Days of inactivity before flagging client', FALSE),
('default_language', 'en', 'string', 'Default system language', TRUE),
('maintenance_mode', 'false', 'boolean', 'Enable maintenance mode', FALSE);
