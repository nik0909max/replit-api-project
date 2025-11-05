
-- Insert test clients into user_profiles
INSERT INTO user_profiles (
  user_id, role, first_name, last_name, phone, country, 
  date_of_birth, address, city, postal_code, is_verified, 
  account_status, risk_score, notes, created_at, updated_at
) VALUES 
('client_001', 'client', 'John', 'Smith', '+1-555-0123', 'United States', '1985-03-15', '123 Main St', 'New York', '10001', 1, 'active', 75, 'High-value client with strong portfolio performance', datetime('now'), datetime('now')),
('client_002', 'client', 'Sarah', 'Johnson', '+1-555-0124', 'Canada', '1990-07-22', '456 Oak Ave', 'Toronto', 'M5V 3A8', 1, 'active', 60, 'Consistent trader, prefers conservative investments', datetime('now'), datetime('now')),
('client_003', 'client', 'Michael', 'Brown', '+44-207-555-0125', 'United Kingdom', '1988-11-03', '789 Bond St', 'London', 'W1S 1GB', 0, 'pending', 45, 'New client, pending KYC verification', datetime('now'), datetime('now')),
('client_004', 'client', 'Emma', 'Wilson', '+49-30-555-0126', 'Germany', '1992-05-18', '321 Friedrich St', 'Berlin', '10969', 1, 'active', 85, 'Aggressive trader with high risk tolerance', datetime('now'), datetime('now')),
('client_005', 'client', 'David', 'Lee', '+86-21-555-0127', 'China', '1987-09-30', '555 Huaihai Rd', 'Shanghai', '200020', 0, 'suspended', 30, 'Account suspended due to compliance issues', datetime('now'), datetime('now'));

-- Insert corresponding client balances
INSERT INTO client_balances (
  user_id, cash_balance, available_balance, margin_balance, 
  portfolio_value, total_equity, currency, created_at, updated_at
) VALUES 
('client_001', 50000.00, 45000.00, 5000.00, 125000.00, 175000.00, 'USD', datetime('now'), datetime('now')),
('client_002', 25000.00, 22000.00, 3000.00, 87500.00, 112500.00, 'USD', datetime('now'), datetime('now')),
('client_003', 10000.00, 10000.00, 0.00, 10000.00, 20000.00, 'USD', datetime('now'), datetime('now')),
('client_004', 75000.00, 65000.00, 10000.00, 250000.00, 325000.00, 'USD', datetime('now'), datetime('now')),
('client_005', 5000.00, 0.00, 5000.00, 15000.00, 20000.00, 'USD', datetime('now'), datetime('now'));

-- Insert client analytics
INSERT INTO client_analytics (
  user_id, total_deposits, total_withdrawals, total_trades,
  avg_trade_size, portfolio_value, profit_loss, activity_score,
  engagement_score, retention_score, overall_potential_score,
  last_calculated_at, created_at, updated_at
) VALUES 
('client_001', 150000.00, 25000.00, 45, 5500.00, 125000.00, 25000.00, 85, 90, 95, 88, datetime('now'), datetime('now'), datetime('now')),
('client_002', 100000.00, 12500.00, 28, 3200.00, 87500.00, 12500.00, 75, 80, 85, 78, datetime('now'), datetime('now'), datetime('now')),
('client_003', 20000.00, 0.00, 5, 2000.00, 10000.00, -10000.00, 25, 30, 40, 32, datetime('now'), datetime('now'), datetime('now')),
('client_004', 300000.00, 50000.00, 120, 8500.00, 250000.00, 75000.00, 95, 95, 90, 93, datetime('now'), datetime('now'), datetime('now')),
('client_005', 35000.00, 20000.00, 15, 2300.00, 15000.00, -20000.00, 15, 20, 25, 20, datetime('now'), datetime('now'), datetime('now'));

-- Insert some KYC verifications
INSERT INTO kyc_verifications (
  user_id, identity_verified, address_verified, phone_verified,
  overall_status, verification_date, verified_by, created_at, updated_at
) VALUES 
('client_001', 1, 1, 1, 'approved', datetime('now', '-10 days'), 'admin@admin', datetime('now'), datetime('now')),
('client_002', 1, 1, 1, 'approved', datetime('now', '-8 days'), 'admin@admin', datetime('now'), datetime('now')),
('client_003', 0, 0, 1, 'pending', NULL, NULL, datetime('now'), datetime('now')),
('client_004', 1, 1, 1, 'approved', datetime('now', '-5 days'), 'admin@admin', datetime('now'), datetime('now')),
('client_005', 1, 0, 1, 'rejected', NULL, NULL, datetime('now'), datetime('now'));

-- Insert some sample trades
INSERT INTO client_trades (
  user_id, asset_symbol, asset_type, trade_type, order_type,
  quantity, price, total_amount, fees, status, execution_price,
  executed_quantity, filled_at, created_at, updated_at
) VALUES 
('client_001', 'AAPL', 'stock', 'buy', 'market', 100, 150.00, 15000.00, 7.50, 'filled', 150.25, 100, datetime('now', '-2 days'), datetime('now'), datetime('now')),
('client_001', 'TSLA', 'stock', 'buy', 'limit', 50, 200.00, 10000.00, 5.00, 'filled', 199.50, 50, datetime('now', '-1 day'), datetime('now'), datetime('now')),
('client_002', 'MSFT', 'stock', 'buy', 'market', 75, 300.00, 22500.00, 11.25, 'filled', 301.00, 75, datetime('now', '-3 days'), datetime('now'), datetime('now')),
('client_004', 'BTC', 'crypto', 'buy', 'market', 2, 50000.00, 100000.00, 50.00, 'filled', 50200.00, 2, datetime('now', '-1 day'), datetime('now'), datetime('now')),
('client_004', 'ETH', 'crypto', 'buy', 'limit', 10, 3000.00, 30000.00, 15.00, 'filled', 2995.00, 10, datetime('now'), datetime('now'), datetime('now'));
