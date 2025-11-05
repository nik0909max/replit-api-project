#!/bin/bash
# Quick database population script

echo "🚀 Populating database with test data..."

# Users
npx wrangler d1 execute DB --local --command "INSERT OR IGNORE INTO user_accounts VALUES ('user-001', 'client@test.com', 'hash1', 'salt1', 'client', datetime('now'));" > /dev/null 2>&1
npx wrangler d1 execute DB --local --command "INSERT OR IGNORE INTO user_accounts VALUES ('admin-001', 'admin@test.com', 'hash2', 'salt2', 'admin', datetime('now'));" > /dev/null 2>&1
echo "✅ Users created"

# Stocks
npx wrangler d1 execute DB --local --command "INSERT OR IGNORE INTO stocks (symbol, name, price, change, change_percent, volume, market_cap, updated_at) VALUES ('AAPL', 'Apple Inc.', 175.50, 2.50, 1.45, 50000000, 2800000000000, datetime('now'));" > /dev/null 2>&1
npx wrangler d1 execute DB --local --command "INSERT OR IGNORE INTO stocks (symbol, name, price, change, change_percent, volume, market_cap, updated_at) VALUES ('GOOGL', 'Alphabet Inc.', 140.25, -1.25, -0.88, 25000000, 1800000000000, datetime('now'));" > /dev/null 2>&1
npx wrangler d1 execute DB --local --command "INSERT OR IGNORE INTO stocks (symbol, name, price, change, change_percent, volume, market_cap, updated_at) VALUES ('MSFT', 'Microsoft', 380.00, 5.00, 1.33, 30000000, 2900000000000, datetime('now'));" > /dev/null 2>&1
echo "✅ Stocks added"

# Forex
npx wrangler d1 execute DB --local --command "INSERT OR IGNORE INTO forex_pairs (pair, rate, change, change_percent, updated_at) VALUES ('EUR/USD', 1.0850, 0.0025, 0.23, datetime('now'));" > /dev/null 2>&1
npx wrangler d1 execute DB --local --command "INSERT OR IGNORE INTO forex_pairs (pair, rate, change, change_percent, updated_at) VALUES ('GBP/USD', 1.2650, -0.0015, -0.12, datetime('now'));" > /dev/null 2>&1
echo "✅ Forex pairs added"

# Commodities
npx wrangler d1 execute DB --local --command "INSERT OR IGNORE INTO commodities (name, symbol, price, unit, change, change_percent, updated_at) VALUES ('Gold', 'XAU', 2050.00, 'oz', 15.50, 0.76, datetime('now'));" > /dev/null 2>&1
npx wrangler d1 execute DB --local --command "INSERT OR IGNORE INTO commodities (name, symbol, price, unit, change, change_percent, updated_at) VALUES ('Silver', 'XAG', 24.50, 'oz', -0.25, -1.01, datetime('now'));" > /dev/null 2>&1
echo "✅ Commodities added"

# Leads
npx wrangler d1 execute DB --local --command "INSERT OR IGNORE INTO leads (title, full_name, email, phone, location, investment, status, created_at, updated_at) VALUES ('Mr', 'John Smith', 'john@example.com', '+1555123456', 'New York', 50000, 'new', datetime('now'), datetime('now'));" > /dev/null 2>&1
npx wrangler d1 execute DB --local --command "INSERT OR IGNORE INTO leads (title, full_name, email, phone, location, investment, status, created_at, updated_at) VALUES ('Ms', 'Jane Doe', 'jane@example.com', '+1555654321', 'California', 75000, 'contacted', datetime('now'), datetime('now'));" > /dev/null 2>&1
echo "✅ Leads added"

# Client balances
npx wrangler d1 execute DB --local --command "INSERT OR IGNORE INTO client_balances (user_id, cash_balance, available_balance, portfolio_value) VALUES ('user-001', 50000.00, 48000.00, 75000.00);" > /dev/null 2>&1
echo "✅ Client balances set"

echo ""
echo "📊 Database populated successfully!"
echo ""

# Verify
echo "Verification:"
npx wrangler d1 execute DB --local --command "SELECT COUNT(*) as user_count FROM user_accounts;" 2>&1 | grep -A 5 "user_count"
npx wrangler d1 execute DB --local --command "SELECT COUNT(*) as stock_count FROM stocks;" 2>&1 | grep -A 5 "stock_count"
npx wrangler d1 execute DB --local --command "SELECT COUNT(*) as lead_count FROM leads;" 2>&1 | grep -A 5 "lead_count"
