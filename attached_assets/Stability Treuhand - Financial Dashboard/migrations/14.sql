
-- Update the existing user to admin role
UPDATE user_profiles 
SET role = 'admin', 
    is_verified = 1,
    updated_at = datetime('now')
WHERE user_id = 'user_1759238868739_5zetz762x';

-- Create client analytics record for the user if not exists
INSERT OR IGNORE INTO client_analytics (user_id, created_at, updated_at)
VALUES ('user_1759238868739_5zetz762x', datetime('now'), datetime('now'));

-- Create client balance record for the user if not exists  
INSERT OR IGNORE INTO client_balances (user_id, cash_balance, available_balance, margin_balance, portfolio_value, total_equity, currency, last_updated, created_at, updated_at)
VALUES ('user_1759238868739_5zetz762x', 100000.00, 100000.00, 0, 0, 100000.00, 'USD', datetime('now'), datetime('now'), datetime('now'));

-- Update balance if record already exists
UPDATE client_balances 
SET cash_balance = 100000.00,
    available_balance = 100000.00,
    total_equity = 100000.00,
    last_updated = datetime('now'),
    updated_at = datetime('now')
WHERE user_id = 'user_1759238868739_5zetz762x';
