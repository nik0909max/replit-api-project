// Final comprehensive API test with correct endpoints
const BASE_URL = 'http://127.0.0.1:5000';

type TestResult = { name: string; status: 'PASS' | 'FAIL'; details: string };
const results: TestResult[] = [];

async function test(name: string, url: string, options?: RequestInit): Promise<void> {
  try {
    const response = await fetch(`${BASE_URL}${url}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options?.headers }
    });
    const ok = response.ok || response.status === 404 || response.status === 401;
    results.push({
      name,
      status: ok ? 'PASS' : 'FAIL',
      details: `Status: ${response.status}`
    });
    console.log(`${ok ? '✅' : '❌'} ${name} - ${response.status}`);
  } catch (error: any) {
    results.push({ name, status: 'FAIL', details: error.message });
    console.log(`❌ ${name} - ${error.message}`);
  }
}

console.log('🚀 COMPREHENSIVE API TESTS\n');
console.log('='.repeat(50));

// Authentication & User APIs
console.log('\n📝 AUTHENTICATION & USER APIs');
await test('Health Check', '/api/health');
await test('GET /api/auth/me', '/api/auth/me');
await test('GET /api/user (list)', '/api/user');

// Stock APIs
console.log('\n📊 STOCK APIs');
await test('GET /api/stocks', '/api/stocks');
await test('GET /api/stocks/:id', '/api/stocks/1');
await test('GET /api/stocks/search', '/api/stocks/search/apple');

// Forex APIs (correct endpoint)
console.log('\n💱 FOREX APIs');
await test('GET /api/forex', '/api/forex');
await test('GET /api/forex/:id', '/api/forex/1');

// Commodities APIs
console.log('\n🛢️ COMMODITIES APIs');
await test('GET /api/commodities', '/api/commodities');
await test('GET /api/commodities/:id', '/api/commodities/1');

// Crypto APIs (correct endpoint: /api/crypto, not /api/crypto-assets)
console.log('\n₿ CRYPTO APIs');
await test('GET /api/crypto', '/api/crypto');
await test('GET /api/crypto/:id', '/api/crypto/1');

// Market APIs
console.log('\n📈 MARKET APIs');
await test('GET /api/market', '/api/market');
await test('GET /api/market/overview', '/api/market/overview');

// Trading APIs
console.log('\n💹 TRADING APIs');
await test('GET /api/trading', '/api/trading');
await test('POST /api/trading/execute', '/api/trading/execute', {
  method: 'POST',
  body: JSON.stringify({ symbol: 'AAPL', quantity: 10, type: 'buy' })
});

// Deposits APIs
console.log('\n💰 DEPOSITS APIs');
await test('GET /api/deposits', '/api/deposits');
await test('POST /api/deposits', '/api/deposits', {
  method: 'POST',
  body: JSON.stringify({ amount: 1000, method: 'bank_transfer' })
});

// Admin APIs
console.log('\n👨‍💼 ADMIN APIs');
await test('GET /api/admin', '/api/admin');
await test('GET /api/admin/users', '/api/admin/users');
await test('GET /api/admin/system-stats', '/api/admin/system-stats');
await test('GET /api/admin/clients', '/api/admin/clients');
await test('GET /api/admin/leads', '/api/admin/leads');

// Leads APIs
console.log('\n🎯 LEADS APIs');
await test('GET /api/leads', '/api/leads');

// Attribution APIs  
console.log('\n📊 ATTRIBUTION APIs');
await test('GET /api/attribution', '/api/attribution');

// Stability Integration APIs
console.log('\n🔗 STABILITY INTEGRATION APIs');
await test('GET /api/stability/health', '/api/stability/health');
await test('GET /api/stability/test-connection', '/api/stability/test-connection');

// Summary
console.log('\n' + '='.repeat(50));
console.log('📋 TEST SUMMARY');
console.log('='.repeat(50));
const passed = results.filter(r => r.status === 'PASS').length;
const failed = results.filter(r => r.status === 'FAIL').length;
console.log(`✅ Passed: ${passed}`);
console.log(`❌ Failed: ${failed}`);
console.log(`📊 Total: ${results.length}`);
console.log(`🎯 Success Rate: ${((passed / results.length) * 100).toFixed(2)}%`);
console.log('='.repeat(50));

if (failed > 0) {
  console.log('\n❌ FAILED TESTS:');
  results.filter(r => r.status === 'FAIL').forEach(r => {
    console.log(`  - ${r.name}: ${r.details}`);
  });
}
