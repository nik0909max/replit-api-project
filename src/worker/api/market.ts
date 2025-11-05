import { Hono } from 'hono';

const market = new Hono();

// Helper to standardize success responses
const ok = (data: unknown) => ({ success: true, data });

// Static mock data used in development to prevent UI errors
const mockOverview = {
  us_markets: [
    { stock: 'DOW', name: 'Dow Jones', price: 38540.12, price_movement: { percentage: 0.32, value: 123.4, movement: 'Up' }, link: 'https://www.wsj.com/market-data/quotes/index/DJIA' },
    { stock: 'SPX', name: 'S&P 500', price: 5221.45, price_movement: { percentage: -0.18, value: -9.5, movement: 'Down' }, link: 'https://www.wsj.com/market-data/quotes/index/SPX' },
    { stock: 'NDX', name: 'Nasdaq 100', price: 17892.33, price_movement: { percentage: 0.54, value: 96.7, movement: 'Up' }, link: 'https://www.wsj.com/market-data/quotes/index/NDX' },
  ],
  european_markets: [
    { stock: 'DAX', name: 'DAX', price: 16122.11, price_movement: { percentage: 0.21, value: 33.5, movement: 'Up' } },
    { stock: 'FTSE', name: 'FTSE 100', price: 7632.55, price_movement: { percentage: -0.12, value: -9.2, movement: 'Down' } },
  ],
  asian_markets: [
    { stock: 'NIK', name: 'Nikkei 225', price: 39054.27, price_movement: { percentage: 0.44, value: 171.3, movement: 'Up' } },
    { stock: 'HSI', name: 'Hang Seng', price: 16892.14, price_movement: { percentage: -0.31, value: -52.8, movement: 'Down' } },
  ],
  crypto: [
    { stock: 'BTC-USD', name: 'Bitcoin', price: 68234.12, price_movement: { percentage: 1.23, value: 829.1, movement: 'Up' } },
    { stock: 'ETH-USD', name: 'Ethereum', price: 3501.88, price_movement: { percentage: -0.84, value: -29.8, movement: 'Down' } },
  ],
  currencies: [
    { stock: 'EUR/USD', name: 'Euro / US Dollar', price: 1.0854, price_movement: { percentage: 0.12, value: 0.0013, movement: 'Up' } },
    { stock: 'GBP/USD', name: 'British Pound / US Dollar', price: 1.2692, price_movement: { percentage: -0.08, value: -0.0010, movement: 'Down' } },
  ],
  commodities: [
    { stock: 'GC', name: 'Gold', price: 2345.22, currency: 'USD', price_movement: { percentage: 0.35, value: 8.1, movement: 'Up' } },
    { stock: 'CL', name: 'Crude Oil', price: 78.41, currency: 'USD', price_movement: { percentage: -1.02, value: -0.81, movement: 'Down' } },
  ],
  news: [
    { title: 'Markets steady ahead of earnings', snippet: 'Investors await major tech earnings...', source: 'Reuters', date: new Date().toISOString(), link: 'https://www.reuters.com' },
    { title: 'Oil slips on demand concerns', snippet: 'Crude dips as demand outlook softens...', source: 'Bloomberg', date: new Date().toISOString(), link: 'https://www.bloomberg.com' },
  ],
};

const mockStockQuote = (symbol: string) => ({
  symbol,
  name: symbol,
  price: 100 + Math.random() * 100,
  currency: 'USD',
  price_movement: {
    percentage: (Math.random() - 0.5) * 2,
    value: (Math.random() - 0.5) * 5,
    movement: Math.random() > 0.5 ? 'Up' : 'Down',
  },
  market_cap: '$500B',
  volume: Math.floor(1_000_000 + Math.random() * 5_000_000),
  day_range: '95.20 - 105.80',
  year_range: '72.10 - 132.40',
  pe_ratio: '24.3',
  dividend_yield: '0.65%',
});

// Overview endpoints
market.get('/overview', (c) => c.json(ok(mockOverview)));
market.get('/enhanced-overview', (c) => c.json(ok(mockOverview)));

// Quotes and searches
market.get('/stock/:symbol', (c) => {
  const symbol = c.req.param('symbol');
  return c.json(ok(mockStockQuote(symbol)));
});

market.get('/search', (c) => {
  const q = c.req.query('q') || '';
  const base = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'META'];
  const results = base
    .filter((s) => s.toLowerCase().includes(q.toLowerCase()))
    .map((s) => mockStockQuote(s));
  return c.json(ok(results));
});

// Segments
market.get('/crypto', (c) => c.json(ok(mockOverview.crypto)));
market.get('/forex', (c) => c.json(ok(mockOverview.currencies)));
market.get('/commodities', (c) => c.json(ok(mockOverview.commodities)));

// Twelve Data compatible mocks
market.get('/twelve-data/quote/:symbol', (c) => {
  const symbol = c.req.param('symbol');
  const now = new Date();
  return c.json(ok({
    symbol,
    name: symbol,
    exchange: 'NASDAQ',
    currency: 'USD',
    datetime: now.toISOString(),
    timestamp: Math.floor(now.getTime() / 1000),
    open: '100.00', high: '105.00', low: '98.50', close: '102.34',
    volume: '15432000', previous_close: '101.12', change: '1.22', percent_change: '1.21',
    average_volume: '12000000', is_market_open: true,
    fifty_two_week: { low: '72.10', high: '132.40', low_change: '30.24', high_change: '-29.96', low_change_percent: '41.9', high_change_percent: '-22.6', range: '72.10 - 132.40' },
    market_cap: '500000000000',
  }));
});

market.get('/twelve-data/time-series/:symbol', (c) => {
  const symbol = c.req.param('symbol');
  const interval = c.req.query('interval') || '1day';
  const outputsize = Number(c.req.query('outputsize') || '30');
  const now = Date.now();
  const step = interval.includes('day') ? 24 * 3600_000 : 3600_000;
  const values = Array.from({ length: outputsize }).map((_, i) => {
    const ts = new Date(now - i * step).toISOString().slice(0, 19).replace('T', ' ');
    const base = 100 + Math.sin(i / 5) * 5 + Math.random() * 2;
    return { datetime: ts, open: (base - 0.5).toFixed(2), high: (base + 1).toFixed(2), low: (base - 1).toFixed(2), close: base.toFixed(2), volume: String(1_000_000 + Math.floor(Math.random() * 500_000)) };
  });
  return c.json(ok({
    meta: { symbol, interval, currency: 'USD', exchange_timezone: 'America/New_York', exchange: 'NASDAQ', mic_code: 'XNAS', type: 'Common Stock' },
    values,
    status: 'ok',
  }));
});

market.get('/twelve-data/crypto/:symbol', (c) => {
  const symbol = c.req.param('symbol');
  const base = mockOverview.crypto.find((x) => x.stock === symbol) || mockOverview.crypto[0];
  return c.json(ok({
    symbol,
    name: base.name,
    exchange: 'CRYPTO',
    currency: 'USD',
    datetime: new Date().toISOString(),
    timestamp: Math.floor(Date.now() / 1000),
    open: String(base.price - 100), high: String(base.price + 100), low: String(base.price - 150), close: String(base.price),
    volume: '250000', previous_close: String(base.price - 50), change: '10.2', percent_change: '1.5', average_volume: '300000', is_market_open: true,
  }));
});

market.get('/twelve-data/search', (c) => {
  const q = (c.req.query('q') || '').toUpperCase();
  const base = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'META'];
  const results = base.filter((s) => s.includes(q)).map((s) => ({ symbol: s, name: s, exchange: 'NASDAQ' }));
  return c.json(ok(results));
});

market.get('/twelve-data/movers', (c) => {
  return c.json(ok({ values: [
    { symbol: 'AAPL', name: 'Apple Inc.', exchange: 'NASDAQ', price: '182.34', change: '3.21', percent_change: '1.79', volume: '22000000' },
    { symbol: 'NVDA', name: 'NVIDIA Corp.', exchange: 'NASDAQ', price: '892.10', change: '-15.40', percent_change: '-1.69', volume: '18000000' },
  ] }));
});

market.get('/twelve-data/earnings', (c) => {
  const today = new Date().toISOString().slice(0, 10);
  return c.json(ok([
    { symbol: 'AAPL', name: 'Apple Inc.', currency: 'USD', exchange: 'NASDAQ', mic_code: 'XNAS', country: 'US', type: 'Common Stock', date: today, time: 'AMC', eps_estimate: '1.24', eps_actual: '1.31', difference: '0.07', surprise_prc: '5.6' },
    { symbol: 'MSFT', name: 'Microsoft Corp.', currency: 'USD', exchange: 'NASDAQ', mic_code: 'XNAS', country: 'US', type: 'Common Stock', date: today, time: 'AMC', eps_estimate: '2.43', eps_actual: '2.55', difference: '0.12', surprise_prc: '4.9' },
  ]));
});

export default market;