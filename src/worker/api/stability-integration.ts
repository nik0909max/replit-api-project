import { Hono } from 'hono';
import { z } from 'zod';

type Bindings = {
  DB: D1Database;
  STABILITY_TREUHAND_API_URL: string;
  STABILITY_TREUHAND_API_KEY: string;
  MOCHA_USERS_SERVICE_API_URL: string;
  MOCHA_USERS_SERVICE_API_KEY: string;
};

const app = new Hono<{ Bindings: Bindings }>();

// Validation schemas for Stability Treuhand integration
const SyncUserSchema = z.object({
  user_id: z.string(),
  email: z.string().email(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  phone: z.string().optional(),
  country: z.string().optional(),
  wealth_category: z.enum(['retail', 'high_net_worth', 'ultra_high_net_worth']).optional(),
  risk_profile: z.enum(['conservative', 'moderate', 'aggressive']).optional(),
});

const PortfolioSyncSchema = z.object({
  user_id: z.string(),
  portfolio_data: z.object({
    total_value: z.number(),
    cash_balance: z.number(),
    investments: z.array(z.object({
      symbol: z.string(),
      name: z.string(),
      quantity: z.number(),
      current_price: z.number(),
      market_value: z.number(),
      asset_type: z.enum(['stock', 'bond', 'crypto', 'commodity', 'forex']),
    })),
    performance: z.object({
      total_return: z.number(),
      day_change: z.number(),
      ytd_return: z.number(),
    }),
  }),
});

const TradeOrderSchema = z.object({
  user_id: z.string(),
  symbol: z.string(),
  side: z.enum(['buy', 'sell']),
  quantity: z.number().positive(),
  order_type: z.enum(['market', 'limit', 'stop_loss']),
  price: z.number().optional(),
  time_in_force: z.enum(['day', 'gtc', 'ioc']).default('day'),
});

// Stability Treuhand API client
class StabilityTreuhandClient {
  constructor(private apiUrl: string, private apiKey: string) { }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${this.apiUrl.replace(/\/$/, '')}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'Mocha-Trading-Platform/1.0',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error');
      throw new Error(`Stability API error ${response.status}: ${errorText}`);
    }

    return response.json();
  }

  async syncUser(userData: z.infer<typeof SyncUserSchema>) {
    return this.request('/api/users/sync', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async getPortfolio(userId: string) {
    return this.request(`/api/portfolio/${userId}`);
  }

  async syncPortfolio(portfolioData: z.infer<typeof PortfolioSyncSchema>) {
    return this.request('/api/portfolio/sync', {
      method: 'POST',
      body: JSON.stringify(portfolioData),
    });
  }

  async submitTradeOrder(orderData: z.infer<typeof TradeOrderSchema>) {
    return this.request('/api/trades/submit', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async getMarketData(symbols: string[]) {
    return this.request('/api/market/batch', {
      method: 'POST',
      body: JSON.stringify({ symbols }),
    });
  }

  async getWealthManagementRecommendations(userId: string) {
    return this.request(`/api/recommendations/${userId}`);
  }

  async testConnection() {
    return this.request('/api/health');
  }
}

// Helper function to check Stability credentials
interface StabilityErrorResponse {
  success: boolean;
  error: string;
  message: string;
  timestamp: string;
}

interface StabilityPortfolio {
  total_value?: number;
  cash_balance?: number;
  investments?: Array<{
    symbol: string;
    name: string;
    quantity: number;
    current_price: number;
    market_value: number;
    asset_type: string;
  }>;
  performance?: {
    total_return: number;
    day_change: number;
    ytd_return: number;
  };
}

function checkStabilityCredentials(env: Bindings): { ok: true } | { ok: false; response: StabilityErrorResponse } {
  if (!env.STABILITY_TREUHAND_API_URL || !env.STABILITY_TREUHAND_API_KEY) {
    return {
      ok: false,
      response: {
        success: false,
        error: 'Stability Treuhand credentials not configured',
        message: 'Please configure STABILITY_TREUHAND_API_URL and STABILITY_TREUHAND_API_KEY environment variables',
        timestamp: new Date().toISOString(),
      }
    };
  }
  return { ok: true };
}

// Helper function to get Stability client
function getStabilityClient(env: Bindings): StabilityTreuhandClient {
  return new StabilityTreuhandClient(env.STABILITY_TREUHAND_API_URL, env.STABILITY_TREUHAND_API_KEY);
}

// Test connection to Stability Treuhand
app.get('/test-connection', async (c) => {
  try {
    if (!c.env.STABILITY_TREUHAND_API_URL || !c.env.STABILITY_TREUHAND_API_KEY) {
      return c.json({
        success: false,
        error: 'Stability Treuhand credentials not configured',
        message: 'Please configure STABILITY_TREUHAND_API_URL and STABILITY_TREUHAND_API_KEY environment variables',
        timestamp: new Date().toISOString(),
      }, 502);
    }

    const stabilityClient = getStabilityClient(c.env);
    const result = await stabilityClient.testConnection();

    return c.json({
      success: true,
      message: 'Successfully connected to Stability Treuhand',
      stability_status: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Stability connection test failed:', error);
    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Connection test failed',
      message: 'Failed to connect to Stability Treuhand API. The service may be unavailable.',
      timestamp: new Date().toISOString(),
    }, 502);
  }
});

// Sync user profile between platforms
app.post('/sync-user', async (c) => {
  try {
    const credCheck = checkStabilityCredentials(c.env);
    if (!credCheck.ok) {
      return c.json(credCheck.response, 502);
    }

    const body = await c.req.json();
    const userData = SyncUserSchema.parse(body);

    const stabilityClient = getStabilityClient(c.env);

    // Get current user profile from our database
    const userProfile = await c.env.DB.prepare(`
      SELECT up.*, ip.investor_type, ip.risk_tolerance, ip.portfolio_value
      FROM user_profiles up
      LEFT JOIN investor_profiles ip ON up.user_id = ip.user_id
      WHERE up.user_id = ?
    `).bind(userData.user_id).first();

    if (!userProfile) {
      return c.json({ error: 'User not found' }, 404);
    }

    // Prepare enhanced user data for Stability
    const portfolioValue = Number(userProfile.portfolio_value) || 0;
    const wealthCategory = portfolioValue > 1000000 ? 'high_net_worth' as const : 'retail' as const;
    const riskProfile = (userProfile.risk_tolerance as 'conservative' | 'moderate' | 'aggressive') || 'moderate' as const;

    const enhancedUserData = {
      ...userData,
      wealth_category: wealthCategory,
      risk_profile: riskProfile,
      trading_platform_id: String(userProfile.user_id),
      sync_timestamp: new Date().toISOString(),
    };

    // Sync with Stability Treuhand
    const stabilityResult = await stabilityClient.syncUser(enhancedUserData);

    // Update our database with sync status
    await c.env.DB.prepare(`
      INSERT OR REPLACE INTO system_settings (setting_key, setting_value, description, updated_at)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP)
    `).bind(
      `stability_sync_${userData.user_id}`,
      JSON.stringify({ status: 'synced', timestamp: new Date().toISOString() }),
      'Stability Treuhand sync status for user'
    ).run();

    return c.json({
      success: true,
      message: 'User synced successfully',
      stability_response: stabilityResult,
    });
  } catch (error) {
    console.error('User sync error:', error);
    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'User sync failed',
    }, 500);
  }
});

// Get portfolio data from Stability Treuhand
app.get('/portfolio/:userId', async (c) => {
  try {
    const credCheck = checkStabilityCredentials(c.env);
    if (!credCheck.ok) {
      return c.json(credCheck.response, 502);
    }

    const userId = c.req.param('userId');
    const stabilityClient = getStabilityClient(c.env);

    // Get portfolio from Stability
    const stabilityPortfolio = await stabilityClient.getPortfolio(userId);

    // Get our local portfolio data
    const localPositions = await c.env.DB.prepare(`
      SELECT * FROM client_positions 
      WHERE user_id = ? AND status = 'open'
    `).bind(userId).all();

    const localBalance = await c.env.DB.prepare(`
      SELECT * FROM client_balances 
      WHERE user_id = ?
    `).bind(userId).first();

    return c.json({
      success: true,
      data: {
        stability_portfolio: stabilityPortfolio,
        local_portfolio: {
          positions: localPositions.results || [],
          balance: localBalance || null,
        },
        combined_value: (Number((stabilityPortfolio as StabilityPortfolio)?.total_value) || 0) + (Number(localBalance?.portfolio_value) || 0),
      },
    });
  } catch (error) {
    console.error('Portfolio fetch error:', error);
    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch portfolio',
    }, 500);
  }
});

// Sync portfolio data to Stability Treuhand
app.post('/sync-portfolio', async (c) => {
  try {
    const credCheck = checkStabilityCredentials(c.env);
    if (!credCheck.ok) {
      return c.json(credCheck.response, 502);
    }

    const body = await c.req.json();
    const portfolioData = PortfolioSyncSchema.parse(body);

    const stabilityClient = getStabilityClient(c.env);
    const result = await stabilityClient.syncPortfolio(portfolioData);

    return c.json({
      success: true,
      message: 'Portfolio synced successfully',
      stability_response: result,
    });
  } catch (error) {
    console.error('Portfolio sync error:', error);
    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Portfolio sync failed',
    }, 500);
  }
});

// Submit trade order to Stability Treuhand
app.post('/submit-trade', async (c) => {
  try {
    const credCheck = checkStabilityCredentials(c.env);
    if (!credCheck.ok) {
      return c.json(credCheck.response, 502);
    }

    const body = await c.req.json();
    const orderData = TradeOrderSchema.parse(body);

    const stabilityClient = getStabilityClient(c.env);

    // Submit to Stability
    const stabilityResult = await stabilityClient.submitTradeOrder(orderData);

    // Record the trade in our local system
    await c.env.DB.prepare(`
      INSERT INTO client_trades (
        user_id, asset_symbol, asset_type, trade_type, order_type,
        quantity, price, total_amount, status, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      orderData.user_id,
      orderData.symbol,
      'cross_platform',
      orderData.side,
      orderData.order_type,
      orderData.quantity,
      orderData.price || 0,
      (orderData.price || 0) * orderData.quantity,
      'submitted_to_stability',
      `Submitted to Stability Treuhand: ${JSON.stringify(stabilityResult)}`
    ).run();

    return c.json({
      success: true,
      message: 'Trade order submitted successfully',
      stability_response: stabilityResult,
    });
  } catch (error) {
    console.error('Trade submission error:', error);
    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Trade submission failed',
    }, 500);
  }
});

// Get market data from Stability Treuhand
app.post('/market-data', async (c) => {
  try {
    const credCheck = checkStabilityCredentials(c.env);
    if (!credCheck.ok) {
      return c.json(credCheck.response, 502);
    }

    const body = await c.req.json();
    const { symbols } = body;

    if (!Array.isArray(symbols) || symbols.length === 0) {
      return c.json({ error: 'Symbols array is required' }, 400);
    }

    const stabilityClient = getStabilityClient(c.env);
    const marketData = await stabilityClient.getMarketData(symbols);

    return c.json({
      success: true,
      data: marketData,
      source: 'stability_treuhand',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Market data fetch error:', error);
    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch market data',
    }, 500);
  }
});

// Get wealth management recommendations
app.get('/recommendations/:userId', async (c) => {
  try {
    const credCheck = checkStabilityCredentials(c.env);
    if (!credCheck.ok) {
      return c.json(credCheck.response, 502);
    }

    const userId = c.req.param('userId');
    const stabilityClient = getStabilityClient(c.env);

    const recommendations = await stabilityClient.getWealthManagementRecommendations(userId);

    return c.json({
      success: true,
      data: recommendations,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Recommendations fetch error:', error);
    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch recommendations',
    }, 500);
  }
});

// Cross-platform data synchronization status
app.get('/sync-status/:userId', async (c) => {
  try {
    const userId = c.req.param('userId');

    const syncStatus = await c.env.DB.prepare(`
      SELECT setting_value FROM system_settings 
      WHERE setting_key = ?
    `).bind(`stability_sync_${userId}`).first();

    const lastSyncData = syncStatus ? (() => {
      try {
        return JSON.parse(syncStatus.setting_value as string);
      } catch {
        return null;
      }
    })() : null;

    return c.json({
      success: true,
      data: {
        user_id: userId,
        last_sync: lastSyncData,
        is_synced: lastSyncData?.status === 'synced',
      },
    });
  } catch (error) {
    console.error('Sync status error:', error);
    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get sync status',
    }, 500);
  }
});

// Webhook handler for Stability Treuhand events
app.post('/webhook/stability-events', async (c) => {
  try {
    const body = await c.req.json();
    const { event_type, user_id, data } = body;

    console.log('Received Stability webhook:', { event_type, user_id });

    switch (event_type) {
      case 'trade_executed':
        // Update our records when Stability executes a trade
        await c.env.DB.prepare(`
          INSERT INTO client_trades (
            user_id, asset_symbol, asset_type, trade_type, order_type,
            quantity, execution_price, executed_quantity, status, notes
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
          user_id,
          data.symbol,
          'stability_executed',
          data.side,
          data.order_type,
          data.quantity,
          data.execution_price,
          data.executed_quantity,
          'filled',
          `Executed by Stability Treuhand: ${JSON.stringify(data)}`
        ).run();
        break;

      case 'portfolio_updated':
        // Update portfolio values
        await c.env.DB.prepare(`
          UPDATE client_balances 
          SET portfolio_value = ?, total_equity = ?, last_updated = CURRENT_TIMESTAMP
          WHERE user_id = ?
        `).bind(data.total_value, data.total_equity, user_id).run();
        break;

      case 'recommendation_generated':
        // Store wealth management recommendations
        await c.env.DB.prepare(`
          INSERT OR REPLACE INTO system_settings (setting_key, setting_value, description, updated_at)
          VALUES (?, ?, ?, CURRENT_TIMESTAMP)
        `).bind(
          `stability_recommendations_${user_id}`,
          JSON.stringify(data.recommendations),
          'Latest wealth management recommendations from Stability Treuhand'
        ).run();
        break;

      default:
        console.log('Unhandled Stability webhook event:', event_type);
    }

    return c.json({ success: true, message: 'Webhook processed' });
  } catch (error) {
    console.error('Webhook processing error:', error);
    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Webhook processing failed',
    }, 500);
  }
});

// Get integration health and statistics
app.get('/health', async (c) => {
  try {
    const credCheck = checkStabilityCredentials(c.env);
    if (!credCheck.ok) {
      return c.json(credCheck.response, 502);
    }

    const stabilityClient = getStabilityClient(c.env);

    // Test Stability connection
    let stabilityHealth;
    try {
      stabilityHealth = await stabilityClient.testConnection();
    } catch (error) {
      stabilityHealth = { status: 'error', message: error instanceof Error ? error.message : 'Unknown error' };
    }

    // Get sync statistics
    const syncStats = await c.env.DB.prepare(`
      SELECT COUNT(*) as total_syncs
      FROM system_settings 
      WHERE setting_key LIKE 'stability_sync_%'
    `).first();

    return c.json({
      success: true,
      data: {
        integration_status: 'active',
        stability_health: stabilityHealth,
        sync_statistics: syncStats,
        last_check: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Health check error:', error);
    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Health check failed',
    }, 500);
  }
});

export default app;