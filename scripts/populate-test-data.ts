// Populate test data in D1 database for testing
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function runD1Command(sql: string) {
  const command = `npx wrangler d1 execute DB --local --command "${sql.replace(/"/g, '\\"')}"`;
  try {
    const { stdout } = await execAsync(command);
    return stdout;
  } catch (error: any) {
    console.error(`Error executing: ${sql}`);
    console.error(error.stderr || error.message);
    return null;
  }
}

async function populateTestData() {
  console.log('🚀 Initializing database schema...');

  // Create tables
  const tables = [
    `CREATE TABLE IF NOT EXISTS user_accounts (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      role TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS user_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL DEFAULT 'client',
      first_name TEXT,
      last_name TEXT,
      email TEXT,
      phone TEXT,
      country TEXT,
      date_of_birth DATE,
      address TEXT,
      city TEXT,
      postal_code TEXT,
      is_verified BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS client_balances (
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
    )`,
    `CREATE TABLE IF NOT EXISTS stocks (
      symbol TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      change REAL,
      change_percent REAL,
      volume INTEGER,
      market_cap REAL,
      updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))
    )`,
    `CREATE TABLE IF NOT EXISTS forex_pairs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pair_symbol TEXT NOT NULL UNIQUE,
      pair_name TEXT,
      base_currency TEXT,
      quote_currency TEXT,
      current_rate REAL NOT NULL,
      change REAL DEFAULT 0,
      change_percent REAL DEFAULT 0,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS commodities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      commodity_name TEXT NOT NULL,
      commodity_symbol TEXT NOT NULL UNIQUE,
      current_price REAL NOT NULL,
      unit TEXT,
      change REAL,
      change_percent REAL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS client_positions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      asset_symbol TEXT NOT NULL,
      asset_type TEXT NOT NULL,
      quantity REAL NOT NULL,
      average_price REAL NOT NULL,
      current_price REAL NOT NULL,
      market_value REAL NOT NULL DEFAULT 0,
      unrealized_pnl REAL NOT NULL DEFAULT 0,
      total_value REAL NOT NULL DEFAULT 0,
      profit_loss REAL NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),
      updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),
      FOREIGN KEY (user_id) REFERENCES user_accounts(id)
    )`,
    `CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      location TEXT,
      address TEXT,
      investment REAL,
      status TEXT DEFAULT 'new',
      created_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),
      updated_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))
    )`,
    `CREATE TABLE IF NOT EXISTS client_analytics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      total_deposits REAL DEFAULT 0,
      total_withdrawals REAL DEFAULT 0,
      portfolio_value REAL DEFAULT 0,
      profit_loss REAL DEFAULT 0,
      activity_score INTEGER DEFAULT 0,
      engagement_score INTEGER DEFAULT 0,
      retention_score INTEGER DEFAULT 0,
      overall_potential_score INTEGER DEFAULT 50,
      last_calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `DROP TABLE IF EXISTS ipo_stocks`,
    `CREATE TABLE IF NOT EXISTS ipo_stocks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_name TEXT NOT NULL,
      stock_symbol TEXT NOT NULL UNIQUE,
      ipo_price REAL NOT NULL,
      current_price REAL,
      market_cap REAL,
      shares_offered INTEGER NOT NULL,
      listing_date DATE,
      status TEXT NOT NULL DEFAULT 'upcoming',
      industry TEXT,
      description TEXT,
      exchange TEXT,
      underwriters TEXT,
      price_range_low REAL,
      price_range_high REAL,
      is_available_to_clients BOOLEAN DEFAULT 1,
      minimum_investment REAL,
      allocation_method TEXT DEFAULT 'fcfs',
      prospectus_url TEXT,
      risk_factors TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS compliance_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entity_type TEXT NOT NULL,
      entity_id INTEGER NOT NULL,
      compliance_type TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `DROP TABLE IF EXISTS kyc_documents`,
    `CREATE TABLE IF NOT EXISTS kyc_documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      document_type TEXT,
      file_path TEXT,
      status TEXT DEFAULT 'pending',
      uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES user_accounts(id)
    )`,
    `DROP TABLE IF EXISTS kyc_verifications`,
    `CREATE TABLE IF NOT EXISTS kyc_verifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL UNIQUE,
      identity_verified BOOLEAN DEFAULT FALSE,
      address_verified BOOLEAN DEFAULT FALSE,
      phone_verified BOOLEAN DEFAULT FALSE,
      overall_status TEXT NOT NULL DEFAULT 'pending',
      verification_date TIMESTAMP,
      verified_by TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`
  ];

  for (const tableSql of tables) {
    await runD1Command(tableSql.replace(/\n/g, ' '));
  }
  console.log('✅ Database schema initialized\n');

  console.log('🚀 Populating D1 database with test data...\n');

  // 1. Create test users
  console.log('👤 Creating test users...');
  
  const users = [
    {
      id: 'user-001',
      email: 'testuser@example.com',
      passwordHash: 'hash123',
      passwordSalt: 'salt123',
      role: 'client'
    },
    {
      id: 'user-002',
      email: 'investor@example.com',
      passwordHash: 'hash456',
      passwordSalt: 'salt456',
      role: 'client'
    }
  ];

  for (const user of users) {
    await runD1Command(
      `INSERT OR IGNORE INTO user_accounts (id, email, password_hash, password_salt, role, created_at) 
       VALUES ('${user.id}', '${user.email}', '${user.passwordHash}', '${user.passwordSalt}', '${user.role}', datetime('now'))`
    );
  }
  console.log(`✅ Created ${users.length} test users\n`);

  // 2. Create user profiles
  console.log('📝 Creating user profiles...');
  await runD1Command(
    `INSERT OR IGNORE INTO user_profiles (user_id, role, first_name, last_name, email, phone, country, date_of_birth, is_verified, created_at, updated_at) 
     VALUES ('user-001', 'client', 'Test', 'User', 'testuser@example.com', '+1234567890', 'USA', '1990-01-01', 0, datetime('now'), datetime('now'))`
  );
  console.log('✅ Created user profiles\n');

  // 3. Create client balances
  console.log('💰 Creating client balances...');
  await runD1Command(
    `INSERT OR IGNORE INTO client_balances (user_id, cash_balance, available_balance, margin_balance, portfolio_value, total_equity, currency, last_updated, created_at, updated_at) 
     VALUES ('user-001', 50000.00, 50000.00, 0.00, 0.00, 50000.00, 'USD', datetime('now'), datetime('now'), datetime('now'))`
  );
  await runD1Command(
    `INSERT OR IGNORE INTO client_balances (user_id, cash_balance, available_balance, margin_balance, portfolio_value, total_equity, currency, last_updated, created_at, updated_at) 
     VALUES ('user-002', 100000.00, 100000.00, 0.00, 0.00, 100000.00, 'USD', datetime('now'), datetime('now'), datetime('now'))`
  );
  console.log('✅ Created client balances\n');

  // 4. Add stocks
  console.log('📊 Adding stock data...');
  const stocks = [
    { symbol: 'AAPL', name: 'Apple Inc.', price: 175.50, change: 2.50, change_percent: 1.45, volume: 50000000, market_cap: 2800000000000 },
    { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 140.25, change: -1.25, change_percent: -0.88, volume: 25000000, market_cap: 1800000000000 },
    { symbol: 'MSFT', name: 'Microsoft Corp.', price: 380.00, change: 5.00, change_percent: 1.33, volume: 30000000, market_cap: 2900000000000 },
    { symbol: 'AMZN', name: 'Amazon.com Inc.', price: 145.75, change: 3.25, change_percent: 2.28, volume: 45000000, market_cap: 1500000000000 },
    { symbol: 'TSLA', name: 'Tesla Inc.', price: 245.00, change: -8.50, change_percent: -3.35, volume: 80000000, market_cap: 750000000000 }
  ];

  for (const stock of stocks) {
    await runD1Command(
      `INSERT OR IGNORE INTO stocks (symbol, name, price, change, change_percent, volume, market_cap, updated_at) 
       VALUES ('${stock.symbol}', '${stock.name}', ${stock.price}, ${stock.change}, ${stock.change_percent}, ${stock.volume}, ${stock.market_cap}, datetime('now'))`
    );
  }
  console.log(`✅ Added ${stocks.length} stocks\n`);

  // 5. Add forex pairs
  console.log('💱 Adding forex data...');
  const forexPairs = [
    { pair: 'EUR/USD', rate: 1.0850, change: 0.0025, change_percent: 0.23 },
    { pair: 'GBP/USD', rate: 1.2650, change: -0.0015, change_percent: -0.12 },
    { pair: 'USD/JPY', rate: 149.50, change: 0.50, change_percent: 0.34 }
  ];

  for (const forex of forexPairs) {
    await runD1Command(
      `INSERT OR IGNORE INTO forex_pairs (pair_symbol, pair_name, base_currency, quote_currency, current_rate, change, change_percent, updated_at, created_at) 
       VALUES ('${forex.pair}', '${forex.pair}', '${forex.pair.split('/')[0]}', '${forex.pair.split('/')[1]}', ${forex.rate}, ${forex.change}, ${forex.change_percent}, datetime('now'), datetime('now'))`
    );
  }
  console.log(`✅ Added ${forexPairs.length} forex pairs\n`);

  // 6. Add commodities
  console.log('🛢️ Adding commodities data...');
  const commodities = [
    { name: 'Gold', symbol: 'XAU', price: 2050.00, unit: 'oz', change: 15.50, change_percent: 0.76 },
    { name: 'Silver', symbol: 'XAG', price: 24.50, unit: 'oz', change: -0.25, change_percent: -1.01 },
    { name: 'Oil', symbol: 'WTI', price: 78.50, unit: 'barrel', change: 2.00, change_percent: 2.61 }
  ];

  for (const commodity of commodities) {
    await runD1Command(
      `INSERT OR IGNORE INTO commodities (commodity_name, commodity_symbol, current_price, unit, change, change_percent, updated_at, created_at) 
       VALUES ('${commodity.name}', '${commodity.symbol}', ${commodity.price}, '${commodity.unit}', ${commodity.change}, ${commodity.change_percent}, datetime('now'), datetime('now'))`
    );
  }
  console.log(`✅ Added ${commodities.length} commodities\n`);

  // 7. Add client positions
  console.log('📈 Adding client positions...');
  await runD1Command(
    `INSERT OR IGNORE INTO client_positions (user_id, asset_symbol, asset_type, quantity, average_price, current_price, total_value, profit_loss, created_at, updated_at) 
     VALUES ('user-001', 'AAPL', 'stock', 100, 170.00, 175.50, 17550.00, 550.00, datetime('now'), datetime('now'))`
  );
  await runD1Command(
    `INSERT OR IGNORE INTO client_positions (user_id, asset_symbol, asset_type, quantity, average_price, current_price, total_value, profit_loss, created_at, updated_at) 
     VALUES ('user-001', 'GOOGL', 'stock', 50, 138.00, 140.25, 7012.50, 112.50, datetime('now'), datetime('now'))`
  );
  console.log('✅ Added client positions\n');

  // 8. Add leads
  console.log('🎯 Adding leads...');
  const leads = [
    { title: 'Mr', full_name: 'John Smith', email: 'john@example.com', phone: '+1555123456', location: 'New York', address: '123 Wall St', investment: 50000, status: 'new' },
    { title: 'Ms', full_name: 'Jane Doe', email: 'jane@example.com', phone: '+1555654321', location: 'California', address: '456 Tech Blvd', investment: 75000, status: 'contacted' },
    { title: 'Dr', full_name: 'Robert Johnson', email: 'robert@example.com', phone: '+1555789012', location: 'Texas', address: '789 Oil Rd', investment: 100000, status: 'qualified' }
  ];

  for (const lead of leads) {
    await runD1Command(
      `INSERT OR IGNORE INTO leads (title, full_name, email, phone, location, address, investment, status, created_at, updated_at) 
       VALUES ('${lead.title}', '${lead.full_name}', '${lead.email}', '${lead.phone}', '${lead.location}', '${lead.address}', ${lead.investment}, '${lead.status}', datetime('now'), datetime('now'))`
    );
  }
  console.log(`✅ Added ${leads.length} leads\n`);

  // 8.5 Add IPOs
  console.log('🚀 Adding IPOs...');
  const ipos = [
    {
      company_name: 'TechNova AI',
      stock_symbol: 'TNAI',
      ipo_price: 25.00,
      shares_offered: 5000000,
      listing_date: '2024-06-15',
      market_cap: 125000000,
      industry: 'Technology',
      description: 'Next-gen AI infrastructure provider',
      exchange: 'NASDAQ',
      underwriters: 'Goldman Sachs, Morgan Stanley',
      price_range_low: 23.00,
      price_range_high: 27.00,
      is_available_to_clients: 1,
      minimum_investment: 1000
    }
  ];

  for (const ipo of ipos) {
    await runD1Command(
      `INSERT OR IGNORE INTO ipo_stocks (
        company_name, stock_symbol, ipo_price, shares_offered, listing_date, market_cap, 
        industry, description, exchange, underwriters, price_range_low, price_range_high, 
        is_available_to_clients, minimum_investment, created_at, updated_at
      ) VALUES (
        '${ipo.company_name}', '${ipo.stock_symbol}', ${ipo.ipo_price}, ${ipo.shares_offered}, '${ipo.listing_date}', ${ipo.market_cap},
        '${ipo.industry}', '${ipo.description}', '${ipo.exchange}', '${ipo.underwriters}', ${ipo.price_range_low}, ${ipo.price_range_high},
        ${ipo.is_available_to_clients}, ${ipo.minimum_investment}, datetime('now'), datetime('now')
      )`
    );
  }
  console.log(`✅ Added ${ipos.length} IPOs\n`);

  // 9. Initialize empty tables to avoid errors
  console.log('🔧 Initializing other tables...');
  await runD1Command("INSERT OR IGNORE INTO kyc_verifications (user_id, overall_status) VALUES ('user-001', 'pending')");
  await runD1Command("INSERT OR IGNORE INTO client_analytics (user_id, overall_potential_score) VALUES ('user-001', 75)");
  console.log('✅ Initialized other tables\\n');

  // 10. Verify data
  console.log('🔍 Verifying data...');
  const userCount = await runD1Command('SELECT COUNT(*) as count FROM user_accounts');
  const stockCount = await runD1Command('SELECT COUNT(*) as count FROM stocks');
  const forexCount = await runD1Command('SELECT COUNT(*) as count FROM forex_pairs');
  const leadCount = await runD1Command('SELECT COUNT(*) as count FROM leads');
  const kycCount = await runD1Command('SELECT COUNT(*) as count FROM kyc_documents');

  console.log('\n📊 DATABASE SUMMARY:');
  console.log('==================');
  console.log('Users:', userCount?.includes('count') ? 'Created' : 'Error');
  console.log('Stocks:', stockCount?.includes('count') ? 'Created' : 'Error');
  console.log('Forex Pairs:', forexCount?.includes('count') ? 'Created' : 'Error');
  console.log('Leads:', leadCount?.includes('count') ? 'Created' : 'Error');
  console.log('KYC Docs:', kycCount?.includes('count') ? 'Created' : 'Error');
  console.log('==================\\n');

  console.log('✅ Test data population complete!\\n');
}

populateTestData().catch(console.error);