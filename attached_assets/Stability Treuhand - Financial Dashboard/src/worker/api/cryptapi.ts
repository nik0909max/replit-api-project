import { Hono } from 'hono';

const cryptapi = new Hono();

// GET /api/cryptapi/info?prices=1 -> proxies to CryptAPI service
cryptapi.get('/info', async (c) => {
  try {
    const prices = c.req.query('prices');
    const url = new URL('https://api.cryptapi.io/info/');
    if (prices) url.searchParams.set('prices', prices);

    const res = await fetch(url.toString(), { headers: { Accept: 'application/json' } });
    if (!res.ok) {
      return c.json({ error: 'Upstream error', status: res.status }, 502);
    }
    const data = await res.json();

    // Cache for 5 minutes at the edge
    c.header('Cache-Control', 's-maxage=300, stale-while-revalidate');
    return c.json(data);
  } catch (error) {
    console.error('CryptAPI info error:', error);
    return c.json({ error: 'Failed to fetch CryptAPI info' }, 500);
  }
});

export default cryptapi;