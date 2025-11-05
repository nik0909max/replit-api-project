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
      id: 'admin-001',
      email: 'admin@stability.com',
      passwordHash: 'adminhash',
      passwordSalt: 'adminsalt',
      role: 'admin'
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
    `INSERT OR IGNORE INTO user_profiles (user_id, first_name, last_name, phone, country, date_of_birth, kyc_status, created_at) 
     VALUES ('user-001', 'Test', 'User', '+1234567890', 'USA', '1990-01-01', 'pending', datetime('now'))`
  );
  await runD1Command(
    `INSERT OR IGNORE INTO user_profiles (user_id, first_name, last_name, phone, country, date_of_birth, kyc_status, created_at) 
     VALUES ('admin-001', 'Admin', 'User', '+1987654321', 'USA', '1985-01-01', 'approved', datetime('now'))`
  );
  console.log('✅ Created user profiles\n');

  // 3. Create client balances
  console.log('💰 Creating client balances...');
  await runD1Command(
    `INSERT OR IGNORE INTO client_balances (user_id, balance, currency, updated_at) 
     VALUES ('user-001', 50000.00, 'USD', datetime('now'))`
  );
  await runD1Command(
    `INSERT OR IGNORE INTO client_balances (user_id, balance, currency, updated_at) 
     VALUES ('user-002', 100000.00, 'USD', datetime('now'))`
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
      `INSERT OR IGNORE INTO forex_pairs (pair, rate, change, change_percent, updated_at) 
       VALUES ('${forex.pair}', ${forex.rate}, ${forex.change}, ${forex.change_percent}, datetime('now'))`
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
      `INSERT OR IGNORE INTO commodities (name, symbol, price, unit, change, change_percent, updated_at) 
       VALUES ('${commodity.name}', '${commodity.symbol}', ${commodity.price}, '${commodity.unit}', ${commodity.change}, ${commodity.change_percent}, datetime('now'))`
    );
  }
  console.log(`✅ Added ${commodities.length} commodities\n`);

  // 7. Add client positions
  console.log('📈 Adding client positions...');
  await runD1Command(
    `INSERT OR IGNORE INTO client_positions (user_id, symbol, asset_type, quantity, average_price, current_price, total_value, profit_loss, created_at) 
     VALUES ('user-001', 'AAPL', 'stock', 100, 170.00, 175.50, 17550.00, 550.00, datetime('now'))`
  );
  await runD1Command(
    `INSERT OR IGNORE INTO client_positions (user_id, symbol, asset_type, quantity, average_price, current_price, total_value, profit_loss, created_at) 
     VALUES ('user-001', 'GOOGL', 'stock', 50, 138.00, 140.25, 7012.50, 112.50, datetime('now'))`
  );
  console.log('✅ Added client positions\n');

  // 8. Add leads
  console.log('🎯 Adding leads...');
  const leads = [
    { title: 'Mr', full_name: 'John Smith', email: 'john@example.com', phone: '+1555123456', location: 'New York', investment: 50000, status: 'new' },
    { title: 'Ms', full_name: 'Jane Doe', email: 'jane@example.com', phone: '+1555654321', location: 'California', investment: 75000, status: 'contacted' },
    { title: 'Dr', full_name: 'Robert Johnson', email: 'robert@example.com', phone: '+1555789012', location: 'Texas', investment: 100000, status: 'qualified' }
  ];

  for (const lead of leads) {
    await runD1Command(
      `INSERT OR IGNORE INTO leads (title, full_name, email, phone, location, investment, status, created_at, updated_at) 
       VALUES ('${lead.title}', '${lead.full_name}', '${lead.email}', '${lead.phone}', '${lead.location}', ${lead.investment}, '${lead.status}', datetime('now'), datetime('now'))`
    );
  }
  console.log(`✅ Added ${leads.length} leads\n`);

  // 9. Verify data
  console.log('🔍 Verifying data...');
  const userCount = await runD1Command('SELECT COUNT(*) as count FROM user_accounts');
  const stockCount = await runD1Command('SELECT COUNT(*) as count FROM stocks');
  const forexCount = await runD1Command('SELECT COUNT(*) as count FROM forex_pairs');
  const leadCount = await runD1Command('SELECT COUNT(*) as count FROM leads');

  console.log('\n📊 DATABASE SUMMARY:');
  console.log('==================');
  console.log('Users:', userCount?.includes('count') ? 'Created' : 'Error');
  console.log('Stocks:', stockCount?.includes('count') ? 'Created' : 'Error');
  console.log('Forex Pairs:', forexCount?.includes('count') ? 'Created' : 'Error');
  console.log('Leads:', leadCount?.includes('count') ? 'Created' : 'Error');
  console.log('==================\n');

  console.log('✅ Test data population complete!\n');
}

populateTestData().catch(console.error);
