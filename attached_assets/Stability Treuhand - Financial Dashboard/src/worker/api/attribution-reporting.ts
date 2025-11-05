import { Hono } from 'hono';

type Bindings = {
  DB: D1Database;
};

const app = new Hono<{ Bindings: Bindings }>();

// Attribution Reporting conversion registration endpoint
app.post('/register-conversion', async (c) => {
  try {
    const conversionData = await c.req.json();
    
    // Validate required conversion data
    if (!conversionData.conversion_type) {
      return c.json({ error: 'conversion_type is required' }, 400);
    }

    // Forward to Google Analytics with required Attribution Reporting headers
    const gaResponse = await fetch('https://www.google-analytics.com/privacy-sandbox/register-os-conversion', {
      method: 'POST',
      headers: {
        'Attribution-Reporting-Eligible': 'trigger=?1',
        'Attribution-Reporting-Support': 'os=?1',
        'Content-Type': 'application/json',
        'User-Agent': c.req.header('User-Agent') || 'Stability-Treuhand-App/1.0'
      },
      body: JSON.stringify(conversionData)
    });

    if (gaResponse.ok) {
      // Log successful conversion registration
      console.log('Conversion registered successfully:', conversionData);
      
      // Optionally store conversion data in local database
      if (conversionData.user_id) {
        await c.env.DB.prepare(`
          INSERT INTO admin_actions (admin_user_id, action_type, target_type, target_id, action_description, created_at)
          VALUES (?, 'conversion_tracking', 'user', ?, ?, datetime('now'))
        `).bind(
          conversionData.user_id,
          conversionData.user_id,
          `OS conversion registered: ${conversionData.conversion_type}`
        ).run();
      }
      
      return c.json({ success: true, message: 'Conversion registered successfully' });
    } else {
      const errorText = await gaResponse.text();
      console.error('GA conversion registration failed:', errorText);
      return c.json({ 
        error: 'Failed to register conversion with Google Analytics',
        details: errorText 
      }, 400);
    }
  } catch (error) {
    console.error('Conversion registration error:', error);
    return c.json({ error: 'Internal server error during conversion registration' }, 500);
  }
});

// Get conversion endpoint for GET-based registrations
app.get('/register-conversion', async (c) => {
  try {
    const conversionParams = new URLSearchParams();
    
    // Extract query parameters
    const url = new URL(c.req.url);
    url.searchParams.forEach((value, key) => {
      conversionParams.append(key, value);
    });

    // Forward to Google Analytics with required Attribution Reporting headers
    const gaResponse = await fetch(`https://www.google-analytics.com/privacy-sandbox/register-os-conversion?${conversionParams}`, {
      method: 'GET',
      headers: {
        'Attribution-Reporting-Eligible': 'trigger=?1',
        'Attribution-Reporting-Support': 'os=?1',
        'User-Agent': c.req.header('User-Agent') || 'Stability-Treuhand-App/1.0'
      }
    });

    if (gaResponse.ok) {
      console.log('GET conversion registered successfully');
      return c.json({ success: true, message: 'Conversion registered successfully' });
    } else {
      const errorText = await gaResponse.text();
      console.error('GA GET conversion registration failed:', errorText);
      return c.json({ 
        error: 'Failed to register conversion with Google Analytics',
        details: errorText 
      }, 400);
    }
  } catch (error) {
    console.error('GET conversion registration error:', error);
    return c.json({ error: 'Internal server error during conversion registration' }, 500);
  }
});

// Test Attribution Reporting API connection
app.get('/test-attribution', async (c) => {
  try {
    // Test conversion with minimal required data
    const testConversion = {
      conversion_type: 'test',
      timestamp: Date.now(),
      source: 'api_test'
    };

    const gaResponse = await fetch('https://www.google-analytics.com/privacy-sandbox/register-os-conversion', {
      method: 'POST',
      headers: {
        'Attribution-Reporting-Eligible': 'trigger=?1',
        'Attribution-Reporting-Support': 'os=?1',
        'Content-Type': 'application/json',
        'User-Agent': 'Stability-Treuhand-App/1.0'
      },
      body: JSON.stringify(testConversion)
    });

    return c.json({
      success: gaResponse.ok,
      status: gaResponse.status,
      statusText: gaResponse.statusText,
      headers: {
        'Attribution-Reporting-Eligible': 'trigger=?1',
        'Attribution-Reporting-Support': 'os=?1'
      },
      testData: testConversion
    });
  } catch (error) {
    console.error('Attribution API test error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return c.json({ error: 'Attribution API test failed', details: errorMessage }, 500);
  }
});

export default app;
