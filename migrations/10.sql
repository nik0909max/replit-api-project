
-- Insert some sample companies for testing
INSERT OR IGNORE INTO companies (id, company_name, company_symbol, industry, description, market_cap, founded_date, headquarters, ceo, employees, website_url, status, is_public, is_hidden_from_clients, created_at, updated_at) VALUES 
(1, 'Apple Inc.', 'AAPL', 'Technology', 'Consumer electronics and software company', 3500000000000, '1976-04-01', 'Cupertino, CA', 'Tim Cook', 164000, 'https://www.apple.com', 'active', 1, 0, datetime('now'), datetime('now')),
(2, 'Microsoft Corporation', 'MSFT', 'Technology', 'Software and cloud services company', 2800000000000, '1975-04-04', 'Redmond, WA', 'Satya Nadella', 221000, 'https://www.microsoft.com', 'active', 1, 0, datetime('now'), datetime('now')),
(3, 'Amazon.com Inc.', 'AMZN', 'Technology', 'E-commerce and cloud computing company', 1700000000000, '1994-07-05', 'Seattle, WA', 'Andy Jassy', 1540000, 'https://www.amazon.com', 'active', 1, 0, datetime('now'), datetime('now')),
(4, 'Tesla Inc.', 'TSLA', 'Automotive', 'Electric vehicle and clean energy company', 800000000000, '2003-07-01', 'Austin, TX', 'Elon Musk', 140473, 'https://www.tesla.com', 'active', 1, 0, datetime('now'), datetime('now')),
(5, 'Alphabet Inc.', 'GOOGL', 'Technology', 'Internet services and products company', 2100000000000, '1998-09-04', 'Mountain View, CA', 'Sundar Pichai', 190000, 'https://www.google.com', 'active', 1, 0, datetime('now'), datetime('now'));

-- Insert some sample stocks
INSERT OR IGNORE INTO stocks (id, company_id, stock_symbol, stock_name, current_price, previous_close, daily_change, daily_change_percent, volume, market_cap, pe_ratio, dividend_yield, sector, exchange, currency, is_outdated, is_hidden_from_clients, created_at, updated_at) VALUES 
(1, 1, 'AAPL', 'Apple Inc.', 195.50, 194.20, 1.30, 0.67, 45000000, 3500000000000, 28.5, 0.44, 'Technology', 'NASDAQ', 'USD', 0, 0, datetime('now'), datetime('now')),
(2, 2, 'MSFT', 'Microsoft Corporation', 425.75, 423.10, 2.65, 0.63, 28000000, 2800000000000, 32.1, 0.68, 'Technology', 'NASDAQ', 'USD', 0, 0, datetime('now'), datetime('now')),
(3, 3, 'AMZN', 'Amazon.com Inc.', 178.25, 176.80, 1.45, 0.82, 35000000, 1700000000000, 45.2, 0.00, 'Technology', 'NASDAQ', 'USD', 0, 0, datetime('now'), datetime('now')),
(4, 4, 'TSLA', 'Tesla Inc.', 248.90, 245.30, 3.60, 1.47, 52000000, 800000000000, 65.8, 0.00, 'Automotive', 'NASDAQ', 'USD', 0, 0, datetime('now'), datetime('now')),
(5, 5, 'GOOGL', 'Alphabet Inc.', 185.40, 184.10, 1.30, 0.71, 22000000, 2100000000000, 24.7, 0.00, 'Technology', 'NASDAQ', 'USD', 0, 0, datetime('now'), datetime('now'));
