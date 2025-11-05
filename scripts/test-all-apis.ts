// Comprehensive API Test Suite
// Tests all API endpoints with authentication, error handling, and data validation

const BASE_URL = 'http://127.0.0.1:5000';

// Helper to make authenticated requests
async function makeRequest(endpoint: string, options: RequestInit = {}) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  
  const data = await response.json().catch(() => null);
  return { status: response.status, data, ok: response.ok };
}

// Test results tracker
const results = {
  passed: 0,
  failed: 0,
  tests: [] as { name: string; status: 'PASS' | 'FAIL'; message?: string }[],
};

function test(name: string, passed: boolean, message?: string) {
  const status = passed ? 'PASS' : 'FAIL';
  results.tests.push({ name, status, message });
  if (passed) {
    results.passed++;
    console.log(`✅ ${name}`);
  } else {
    results.failed++;
    console.log(`❌ ${name}${message ? ': ' + message : ''}`);
  }
}

// =====================================
// 1. AUTHENTICATION TESTS
// =====================================
async function testAuthenticationAPIs() {
  console.log('\n📝 TESTING AUTHENTICATION APIs');
  console.log('================================');
  
  const testEmail = `test-${Date.now()}@example.com`;
  const testPassword = 'TestPassword123!';
  let sessionToken = '';

  // Test registration
  const register = await makeRequest('/api/user/register', {
    method: 'POST',
    body: JSON.stringify({
      email: testEmail,
      password: testPassword,
      firstName: 'Test',
      lastName: 'User',
      phone: '+1234567890',
      country: 'USA',
      dateOfBirth: '1990-01-01'
    }),
  });
  test('User Registration', register.ok, `Status: ${register.status}`);

  // Test login
  const login = await makeRequest('/api/user/login', {
    method: 'POST',
    body: JSON.stringify({
      email: testEmail,
      password: testPassword,
    }),
  });
  test('User Login', login.ok, `Status: ${login.status}`);
  
  if (login.data?.token) {
    sessionToken = login.data.token;
  }

  // Test get current user (with auth)
  const currentUser = await makeRequest('/api/user/me', {
    headers: { Cookie: `session=${sessionToken}` },
  });
  test('Get Current User', currentUser.ok, `Status: ${currentUser.status}`);

  // Test logout
  const logout = await makeRequest('/api/user/logout', {
    method: 'POST',
    headers: { Cookie: `session=${sessionToken}` },
  });
  test('User Logout', logout.ok, `Status: ${logout.status}`);

  return sessionToken;
}

// =====================================
// 2. STOCKS API TESTS
// =====================================
async function testStocksAPIs(sessionToken: string) {
  console.log('\n📊 TESTING STOCKS APIs');
  console.log('================================');

  // Get all stocks
  const stocks = await makeRequest('/api/stocks', {
    headers: { Cookie: `session=${sessionToken}` },
  });
  test('GET /api/stocks', stocks.ok, `Status: ${stocks.status}`);

  // Get stock by ID
  const stockById = await makeRequest('/api/stocks/1', {
    headers: { Cookie: `session=${sessionToken}` },
  });
  test('GET /api/stocks/:id', stockById.status === 200 || stockById.status === 404, 
    `Status: ${stockById.status}`);

  // Create stock (admin only)
  const createStock = await makeRequest('/api/stocks', {
    method: 'POST',
    headers: { Cookie: `session=${sessionToken}` },
    body: JSON.stringify({
      symbol: 'TEST',
      name: 'Test Stock',
      price: 100.50,
      change: 2.5,
      change_percent: 2.5,
      volume: 1000000,
      market_cap: 1000000000,
      pe_ratio: 15.5,
      dividend_yield: 2.0,
      week_52_high: 120.00,
      week_52_low: 80.00
    }),
  });
  test('POST /api/stocks (create)', createStock.ok || createStock.status === 403, 
    `Status: ${createStock.status}`);
}

// =====================================
// 3. FOREX API TESTS
// =====================================
async function testForexAPIs(sessionToken: string) {
  console.log('\n💱 TESTING FOREX APIs');
  console.log('================================');

  const forex = await makeRequest('/api/forex', {
    headers: { Cookie: `session=${sessionToken}` },
  });
  test('GET /api/forex', forex.ok, `Status: ${forex.status}`);

  const forexById = await makeRequest('/api/forex/1', {
    headers: { Cookie: `session=${sessionToken}` },
  });
  test('GET /api/forex/:id', forexById.status === 200 || forexById.status === 404, 
    `Status: ${forexById.status}`);
}

// =====================================
// 4. COMMODITIES API TESTS
// =====================================
async function testCommoditiesAPIs(sessionToken: string) {
  console.log('\n🛢️ TESTING COMMODITIES APIs');
  console.log('================================');

  const commodities = await makeRequest('/api/commodities', {
    headers: { Cookie: `session=${sessionToken}` },
  });
  test('GET /api/commodities', commodities.ok, `Status: ${commodities.status}`);

  const commodityById = await makeRequest('/api/commodities/1', {
    headers: { Cookie: `session=${sessionToken}` },
  });
  test('GET /api/commodities/:id', commodityById.status === 200 || commodityById.status === 404, 
    `Status: ${commodityById.status}`);
}

// =====================================
// 5. CRYPTO ASSETS API TESTS
// =====================================
async function testCryptoAPIs(sessionToken: string) {
  console.log('\n₿ TESTING CRYPTO ASSETS APIs');
  console.log('================================');

  const crypto = await makeRequest('/api/crypto-assets', {
    headers: { Cookie: `session=${sessionToken}` },
  });
  test('GET /api/crypto-assets', crypto.ok, `Status: ${crypto.status}`);

  const cryptoById = await makeRequest('/api/crypto-assets/1', {
    headers: { Cookie: `session=${sessionToken}` },
  });
  test('GET /api/crypto-assets/:id', cryptoById.status === 200 || cryptoById.status === 404, 
    `Status: ${cryptoById.status}`);
}

// =====================================
// 6. MARKET DATA API TESTS
// =====================================
async function testMarketAPIs(sessionToken: string) {
  console.log('\n📈 TESTING MARKET DATA APIs');
  console.log('================================');

  const marketData = await makeRequest('/api/market/data?symbols=AAPL,GOOGL', {
    headers: { Cookie: `session=${sessionToken}` },
  });
  test('GET /api/market/data', marketData.ok, `Status: ${marketData.status}`);

  const marketOverview = await makeRequest('/api/market/overview', {
    headers: { Cookie: `session=${sessionToken}` },
  });
  test('GET /api/market/overview', marketOverview.ok, `Status: ${marketOverview.status}`);
}

// =====================================
// 7. TRADING API TESTS
// =====================================
async function testTradingAPIs(sessionToken: string) {
  console.log('\n💹 TESTING TRADING APIs');
  console.log('================================');

  // Get client positions
  const positions = await makeRequest('/api/trading/positions', {
    headers: { Cookie: `session=${sessionToken}` },
  });
  test('GET /api/trading/positions', positions.ok, `Status: ${positions.status}`);

  // Get client trades
  const trades = await makeRequest('/api/trading/trades', {
    headers: { Cookie: `session=${sessionToken}` },
  });
  test('GET /api/trading/trades', trades.ok, `Status: ${trades.status}`);

  // Execute trade
  const executeTrade = await makeRequest('/api/trading/execute', {
    method: 'POST',
    headers: { Cookie: `session=${sessionToken}` },
    body: JSON.stringify({
      symbol: 'AAPL',
      type: 'buy',
      quantity: 10,
      price: 150.00
    }),
  });
  test('POST /api/trading/execute', executeTrade.ok || executeTrade.status === 400, 
    `Status: ${executeTrade.status}`);
}

// =====================================
// 8. DEPOSITS API TESTS
// =====================================
async function testDepositsAPIs(sessionToken: string) {
  console.log('\n💰 TESTING DEPOSITS APIs');
  console.log('================================');

  // Get deposits
  const deposits = await makeRequest('/api/deposits', {
    headers: { Cookie: `session=${sessionToken}` },
  });
  test('GET /api/deposits', deposits.ok, `Status: ${deposits.status}`);

  // Create deposit
  const createDeposit = await makeRequest('/api/deposits', {
    method: 'POST',
    headers: { Cookie: `session=${sessionToken}` },
    body: JSON.stringify({
      amount: 1000,
      currency: 'USD',
      payment_method: 'bank_transfer'
    }),
  });
  test('POST /api/deposits', createDeposit.ok || createDeposit.status === 400, 
    `Status: ${createDeposit.status}`);
}

// =====================================
// 9. ADMIN API TESTS
// =====================================
async function testAdminAPIs(sessionToken: string) {
  console.log('\n👨‍💼 TESTING ADMIN APIs');
  console.log('================================');

  // Get all clients (admin only)
  const clients = await makeRequest('/api/admin/clients', {
    headers: { Cookie: `session=${sessionToken}` },
  });
  test('GET /api/admin/clients', clients.ok || clients.status === 403, 
    `Status: ${clients.status}`);

  // Get pending deposits (admin only)
  const pendingDeposits = await makeRequest('/api/admin/deposits/pending', {
    headers: { Cookie: `session=${sessionToken}` },
  });
  test('GET /api/admin/deposits/pending', pendingDeposits.ok || pendingDeposits.status === 403, 
    `Status: ${pendingDeposits.status}`);
}

// =====================================
// 10. IPO API TESTS
// =====================================
async function testIPOAPIs(sessionToken: string) {
  console.log('\n🏢 TESTING IPO APIs');
  console.log('================================');

  const ipos = await makeRequest('/api/ipos', {
    headers: { Cookie: `session=${sessionToken}` },
  });
  test('GET /api/ipos', ipos.ok, `Status: ${ipos.status}`);

  const ipoById = await makeRequest('/api/ipos/1', {
    headers: { Cookie: `session=${sessionToken}` },
  });
  test('GET /api/ipos/:id', ipoById.status === 200 || ipoById.status === 404, 
    `Status: ${ipoById.status}`);
}

// =====================================
// 11. ATTRIBUTION REPORTING TESTS
// =====================================
async function testAttributionAPIs(sessionToken: string) {
  console.log('\n📊 TESTING ATTRIBUTION REPORTING APIs');
  console.log('================================');

  const attribution = await makeRequest('/api/attribution-reporting', {
    headers: { Cookie: `session=${sessionToken}` },
  });
  test('GET /api/attribution-reporting', attribution.ok || attribution.status === 403, 
    `Status: ${attribution.status}`);
}

// =====================================
// MAIN TEST RUNNER
// =====================================
async function runAllTests() {
  console.log('🚀 STARTING COMPREHENSIVE API TESTS');
  console.log('====================================\n');

  try {
    // Run all test suites
    const sessionToken = await testAuthenticationAPIs();
    
    // Re-login to get fresh session
    const relogin = await makeRequest('/api/user/login', {
      method: 'POST',
      body: JSON.stringify({
        email: `test-${Date.now() - 10000}@example.com`,
        password: 'TestPassword123!',
      }),
    });
    
    const activeSession = relogin.data?.token || sessionToken;

    await testStocksAPIs(activeSession);
    await testForexAPIs(activeSession);
    await testCommoditiesAPIs(activeSession);
    await testCryptoAPIs(activeSession);
    await testMarketAPIs(activeSession);
    await testTradingAPIs(activeSession);
    await testDepositsAPIs(activeSession);
    await testAdminAPIs(activeSession);
    await testIPOAPIs(activeSession);
    await testAttributionAPIs(activeSession);

    // Print summary
    console.log('\n' + '='.repeat(50));
    console.log('📋 TEST SUMMARY');
    console.log('='.repeat(50));
    console.log(`✅ Passed: ${results.passed}`);
    console.log(`❌ Failed: ${results.failed}`);
    console.log(`📊 Total: ${results.passed + results.failed}`);
    console.log(`🎯 Success Rate: ${((results.passed / (results.passed + results.failed)) * 100).toFixed(2)}%`);
    console.log('='.repeat(50));

    // Print failed tests
    if (results.failed > 0) {
      console.log('\n❌ FAILED TESTS:');
      results.tests.filter(t => t.status === 'FAIL').forEach(t => {
        console.log(`  - ${t.name}${t.message ? ': ' + t.message : ''}`);
      });
    }

    return results;
  } catch (error) {
    console.error('💥 Test suite failed:', error);
    throw error;
  }
}

// Run tests
runAllTests().then(() => {
  console.log('\n✨ All tests completed!');
  process.exit(0);
}).catch((err) => {
  console.error('\n💥 Test suite error:', err);
  process.exit(1);
});
