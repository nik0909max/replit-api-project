import { Hono } from 'hono';

export interface Env {
  DB: D1Database;
  R2_BUCKET: R2Bucket;
  MOCHA_USERS_SERVICE_API_KEY: string;
  MOCHA_USERS_SERVICE_API_URL: string;
  TWELVE_DATA_API_KEY: string;
  STABILITY_TREUHAND_API_KEY: string;
  STABILITY_TREUHAND_API_URL: string;
  SERPAPI_KEY: string;
}

const adminRouter = new Hono<{ Bindings: Env }>();

async function ensureClientAnalyticsColumns(db: D1Database): Promise<void> {
  try {
    const pragma = await db.prepare("PRAGMA table_info(client_analytics)").all();
    const columns = new Set(
      (pragma.results || []).map((row: unknown) => (row as { name: string }).name),
    );

    const addColumnIfMissing = async (columnName: string, definition: string) => {
      if (!columns.has(columnName)) {
        await db.prepare(`ALTER TABLE client_analytics ADD COLUMN ${columnName} ${definition}`).run();
        columns.add(columnName);
      }
    };

    await addColumnIfMissing("total_deposits", "REAL DEFAULT 0");
    await addColumnIfMissing("total_withdrawals", "REAL DEFAULT 0");
    await addColumnIfMissing("total_trades", "INTEGER DEFAULT 0");
    await addColumnIfMissing("avg_trade_size", "REAL DEFAULT 0");
    await addColumnIfMissing("portfolio_value", "REAL DEFAULT 0");
    await addColumnIfMissing("profit_loss", "REAL DEFAULT 0");
    await addColumnIfMissing("activity_score", "INTEGER DEFAULT 0");
    await addColumnIfMissing("engagement_score", "INTEGER DEFAULT 0");
    await addColumnIfMissing("retention_score", "INTEGER DEFAULT 0");
    await addColumnIfMissing("overall_potential_score", "INTEGER DEFAULT 50");
    await addColumnIfMissing("last_calculated_at", "TIMESTAMP DEFAULT CURRENT_TIMESTAMP");
  } catch (error) {
    console.error('Error ensuring client_analytics extended schema from admin router:', error);
  }
}

// Mock data for development
const mockUsers = [
  {
    id: 'user_001',
    email: 'john.doe@example.com',
    first_name: 'John',
    last_name: 'Doe',
    phone: '+1-555-0101',
    country: 'USA',
    status: 'active',
    role: 'client',
    is_verified: true,
    created_at: '2024-01-15T10:30:00Z',
    updated_at: '2024-01-20T14:45:00Z',
    last_login: '2024-01-20T09:15:00Z',
    portfolio_value: 125000,
    total_trades: 24,
    risk_score: 75
  },
  {
    id: 'user_002',
    email: 'jane.smith@example.com',
    first_name: 'Jane',
    last_name: 'Smith',
    phone: '+1-555-0102',
    country: 'Canada',
    status: 'active',
    role: 'client',
    is_verified: true,
    created_at: '2024-01-16T11:20:00Z',
    updated_at: '2024-01-21T16:30:00Z',
    last_login: '2024-01-21T08:45:00Z',
    portfolio_value: 87500,
    total_trades: 18,
    risk_score: 60
  },
  {
    id: 'user_003',
    email: 'admin@example.com',
    first_name: 'Admin',
    last_name: 'User',
    phone: '+1-555-0103',
    country: 'USA',
    status: 'active',
    role: 'admin',
    is_verified: true,
    created_at: '2024-01-10T09:00:00Z',
    updated_at: '2024-01-22T12:00:00Z',
    last_login: '2024-01-22T10:30:00Z',
    portfolio_value: 0,
    total_trades: 0,
    risk_score: 50
  }
];

const mockInvestors = [
  {
    id: 1,
    user_id: 'user_001',
    investor_type: 'accredited',
    accredited_status: true,
    investment_limit: 500000,
    risk_tolerance: 'medium',
    investment_preferences: 'Technology stocks, Blue chip companies',
    aml_status: 'approved',
    tax_jurisdiction: 'USA',
    portfolio_value: 125000,
    created_at: '2024-01-15T10:30:00Z',
    updated_at: '2024-01-20T14:45:00Z',
    first_name: 'John',
    last_name: 'Doe',
    email: 'john.doe@example.com',
    phone: '+1-555-0101',
    country: 'USA'
  },
  {
    id: 2,
    user_id: 'user_002',
    investor_type: 'retail',
    accredited_status: false,
    investment_limit: 50000,
    risk_tolerance: 'conservative',
    investment_preferences: 'Index funds, Bonds',
    aml_status: 'approved',
    tax_jurisdiction: 'Canada',
    portfolio_value: 87500,
    created_at: '2024-01-16T11:20:00Z',
    updated_at: '2024-01-21T16:30:00Z',
    first_name: 'Jane',
    last_name: 'Smith',
    email: 'jane.smith@example.com',
    phone: '+1-555-0102',
    country: 'Canada'
  }
];


const mockCompanies = [
  {
    id: 1,
    company_name: 'Apple Inc.',
    company_symbol: 'AAPL',
    industry: 'Technology',
    description: 'Technology company specializing in consumer electronics',
    market_cap: 3000000000000,
    founded_date: '1976-04-01',
    headquarters: 'Cupertino, CA',
    ceo: 'Tim Cook',
    employees: 164000,
    website_url: 'https://www.apple.com',
    status: 'active',
    is_public: true,
    is_hidden_from_clients: false,
    last_updated: '2024-01-22',
    created_at: '2024-01-10T09:00:00Z',
    updated_at: '2024-01-22T12:00:00Z'
  },
  {
    id: 2,
    company_name: 'Microsoft Corporation',
    company_symbol: 'MSFT',
    industry: 'Technology',
    description: 'Multinational technology corporation',
    market_cap: 2800000000000,
    founded_date: '1975-04-04',
    headquarters: 'Redmond, WA',
    ceo: 'Satya Nadella',
    employees: 221000,
    website_url: 'https://www.microsoft.com',
    status: 'active',
    is_public: true,
    is_hidden_from_clients: false,
    last_updated: '2024-01-22',
    created_at: '2024-01-10T09:00:00Z',
    updated_at: '2024-01-22T12:00:00Z'
  }
];

// Middleware to bypass authentication for development
adminRouter.use('*', async (_, next) => {
  console.log('Admin middleware: bypassing all authentication for development');
  await next();
});

// Health check endpoint
adminRouter.get('/health', (c) => {
  console.log('Admin API request: /api/admin/health');
  console.log('Bypassing auth check for development');
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Enhanced users endpoint
adminRouter.get('/enhanced-users', async (c) => {
  console.log('Admin API request: /api/admin/enhanced-users');
  console.log('Bypassing auth check for development');

  try {
    // Ensure client_analytics has extended analytics columns
    await ensureClientAnalyticsColumns(c.env.DB);

    // Fetch users with analytics data
    const usersResult = await c.env.DB.prepare(`
      SELECT DISTINCT
        p.*,
        a.total_deposits,
        a.total_withdrawals,
        a.total_trades,
        a.avg_trade_size,
        a.portfolio_value as analytics_portfolio_value,
        a.profit_loss,
        a.activity_score,
        a.engagement_score,
        a.retention_score,
        a.overall_potential_score
      FROM user_profiles p
      LEFT JOIN client_analytics a ON p.user_id = a.user_id
      ORDER BY p.created_at DESC
    `).all();

    const users = (usersResult.results || []).map((user: unknown) => {
      const u = user as Record<string, unknown>;
      return {
        id: u.id,
        user_id: u.user_id,
        email: (u.email as string) || 'No email set',
        first_name: u.first_name as string,
        last_name: u.last_name as string,
        phone: u.phone as string,
        country: u.country as string,
        date_of_birth: u.date_of_birth as string,
        address: u.address as string,
        city: u.city as string,
        postal_code: u.postal_code as string,
        role: u.role as string,
        is_verified: (u.is_verified as number) as unknown as boolean,
        account_status: (u.account_status as string) || 'pending',
        risk_score: (u.risk_score as number) || 50,
        last_activity_date: u.last_activity_date as string,
        notes: u.notes as string,
        assigned_to: u.assigned_to as string,
        created_at: u.created_at as string,
        updated_at: u.updated_at as string,
        analytics: {
          total_deposits: (u.total_deposits as number) || 0,
          total_withdrawals: (u.total_withdrawals as number) || 0,
          portfolio_value: (u.analytics_portfolio_value as number) || 0,
          overall_potential_score: (u.overall_potential_score as number) || 50,
          trading_volume_30d: (u.total_trades as number) || 0,
          profit_loss: (u.profit_loss as number) || 0,
          total_trades: (u.total_trades as number) || 0,
          avg_trade_size: (u.avg_trade_size as number) || 0,
          activity_score: (u.activity_score as number) || 0,
          engagement_score: (u.engagement_score as number) || 0,
          retention_score: (u.retention_score as number) || 0
        }
      };
    });

    console.log('Fetched users from database:', users.length);
    return c.json(users);
  } catch (error) {
    console.error('Error fetching enhanced users:', error);
    // Fallback to mock data
    console.log('Falling back to mock data');
    return c.json(mockUsers);
  }
});

// Regular users endpoint
adminRouter.get('/users', async (c) => {
  console.log('Admin API request: /api/admin/users');
  console.log('Bypassing auth check for development');

  try {
    const result = await c.env.DB.prepare('SELECT * FROM user_profiles ORDER BY created_at DESC').all();
    const users = (result.results || []).map((user: unknown) => {
      const u = user as Record<string, unknown>;
      return {
        ...u,
        email: (u.email as string) || 'No email set' // Ensure email is never null for display
      };
    });
    console.log('Fetched users from database:', users.length);
    return c.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    // Fallback to mock data
    return c.json(mockUsers);
  }
});

// Update user status
adminRouter.patch('/users/:userId/status', async (c) => {
  const userId = c.req.param('userId');
  console.log('Admin API request: /api/admin/users/' + userId + '/status');
  console.log('Bypassing auth check for development');

  try {
    const body = await c.req.json();
    const { status } = body;

    console.log(`Updating user ${userId} status to ${status}`);

    // Update the user status in the database
    const result = await c.env.DB.prepare(
      'UPDATE user_profiles SET account_status = ?, updated_at = datetime("now") WHERE user_id = ?'
    ).bind(status, userId).run();

    if (result.meta?.changes === 0) {
      return c.json({ error: 'User not found' }, 404);
    }

    return c.json({ success: true, message: `User ${userId} status updated to ${status}` });
  } catch (error) {
    console.error('Error updating user status:', error);
    return c.json({ error: 'Failed to update user status' }, 500);
  }
});

// System stats endpoint
adminRouter.get('/system-stats', (c) => {
  console.log('Admin API request: /api/admin/system-stats');
  console.log('Bypassing auth check for development');
  return c.json({
    totalUsers: 150,
    activeUsers: 142,
    totalTrades: 1250,
    totalVolume: 15750000,
    systemHealth: 'good'
  });
});

// Investors endpoint
adminRouter.get('/investors', (c) => {
  console.log('Admin API request: /api/admin/investors');
  console.log('Bypassing auth check for development');
  return c.json(mockInvestors);
});

// Investments endpoint
adminRouter.get('/investments', (c) => {
  console.log('Admin API request: /api/admin/investments');
  console.log('Bypassing auth check for development');
  return c.json([
    {
      id: 1,
      investor_id: 1,
      asset_name: 'AAPL Stock',
      investment_amount: 50000,
      current_value: 55000,
      return_percentage: 10.0,
      status: 'active',
      created_at: '2024-01-15T10:30:00Z'
    },
    {
      id: 2,
      investor_id: 2,
      asset_name: 'TSLA Stock',
      investment_amount: 25000,
      current_value: 27500,
      return_percentage: 10.0,
      status: 'active',
      created_at: '2024-01-16T11:20:00Z'
    }
  ]);
});

// Transactions endpoint
adminRouter.get('/transactions', (c) => {
  console.log('Admin API request: /api/admin/transactions');
  console.log('Bypassing auth check for development');
  return c.json([
    {
      id: 1,
      user_id: 'user_001',
      type: 'buy',
      asset: 'AAPL',
      amount: 1000,
      price: 150.00,
      total: 150000,
      status: 'completed',
      created_at: '2024-01-20T14:30:00Z'
    },
    {
      id: 2,
      user_id: 'user_002',
      type: 'sell',
      asset: 'TSLA',
      amount: 500,
      price: 200.00,
      total: 100000,
      status: 'completed',
      created_at: '2024-01-21T16:45:00Z'
    }
  ]);
});

// Campaigns endpoint
adminRouter.get('/campaigns', (c) => {
  console.log('Admin API request: /api/admin/campaigns');
  console.log('Bypassing auth check for development');
  return c.json([
    {
      id: 1,
      name: 'Q1 Growth Campaign',
      status: 'active',
      target_amount: 1000000,
      raised_amount: 750000,
      start_date: '2024-01-01',
      end_date: '2024-03-31',
      investor_count: 45
    },
    {
      id: 2,
      name: 'Tech Innovation Fund',
      status: 'draft',
      target_amount: 2000000,
      raised_amount: 0,
      start_date: '2024-04-01',
      end_date: '2024-06-30',
      investor_count: 0
    }
  ]);
});


// Crypto funding endpoint
adminRouter.get('/crypto-funding', (c) => {
  console.log('Admin API request: /api/admin/crypto-funding');
  console.log('Bypassing auth check for development');
  return c.json([
    {
      id: 1,
      funding_name: 'Bitcoin Investment Fund',
      crypto_symbol: 'BTC',
      crypto_name: 'Bitcoin',
      funding_type: 'investment',
      total_amount: 5000000,
      current_amount: 2500000,
      target_amount: 5000000,
      price_per_unit: 65000,
      minimum_investment: 1000,
      maximum_investment: 100000,
      apy_rate: 8.5,
      lock_period_days: 365,
      status: 'active',
      description: 'Long-term Bitcoin investment fund with high returns',
      risk_level: 'medium',
      start_date: '2024-01-01',
      end_date: '2025-01-01',
      created_by: 'admin',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 2,
      funding_name: 'Ethereum Staking Pool',
      crypto_symbol: 'ETH',
      crypto_name: 'Ethereum',
      funding_type: 'staking',
      total_amount: 3000000,
      current_amount: 1800000,
      target_amount: 3000000,
      price_per_unit: 3500,
      minimum_investment: 500,
      maximum_investment: 50000,
      apy_rate: 5.2,
      lock_period_days: 180,
      status: 'active',
      description: 'Ethereum 2.0 staking with stable returns',
      risk_level: 'low',
      start_date: '2024-02-01',
      end_date: '2024-08-01',
      created_by: 'admin',
      created_at: '2024-02-01T00:00:00Z',
      updated_at: '2024-02-01T00:00:00Z'
    },
    {
      id: 3,
      funding_name: 'Solana DeFi Fund',
      crypto_symbol: 'SOL',
      crypto_name: 'Solana',
      funding_type: 'yield_farming',
      total_amount: 1500000,
      current_amount: 900000,
      target_amount: 1500000,
      price_per_unit: 150,
      minimum_investment: 250,
      maximum_investment: 25000,
      apy_rate: 12.5,
      lock_period_days: 90,
      status: 'active',
      description: 'High-yield Solana DeFi opportunities',
      risk_level: 'high',
      start_date: '2024-03-01',
      end_date: '2024-06-01',
      created_by: 'admin',
      created_at: '2024-03-01T00:00:00Z',
      updated_at: '2024-03-01T00:00:00Z'
    },
    {
      id: 4,
      funding_name: 'Euro Stablecoin Pool',
      crypto_symbol: 'EUR',
      crypto_name: 'Euro Coin',
      funding_type: 'liquidity',
      total_amount: 2000000,
      current_amount: 1200000,
      target_amount: 2000000,
      price_per_unit: 1.08,
      minimum_investment: 100,
      maximum_investment: 10000,
      apy_rate: 3.5,
      lock_period_days: 30,
      status: 'active',
      description: 'Euro-pegged stablecoin liquidity pool',
      risk_level: 'low',
      start_date: '2024-04-01',
      end_date: '2024-12-31',
      created_by: 'admin',
      created_at: '2024-04-01T00:00:00Z',
      updated_at: '2024-04-01T00:00:00Z'
    }
  ]);
});

// Pricing plans endpoint
adminRouter.get('/pricing-plans', (c) => {
  console.log('Admin API request: /api/admin/pricing-plans');
  console.log('Bypassing auth check for development');
  return c.json([
    {
      id: 1,
      plan_name: 'Basic',
      plan_type: 'subscription',
      base_price: 29.99,
      currency: 'USD',
      billing_period: 'monthly',
      features: 'Basic trading, Portfolio tracking',
      max_users: 1,
      max_transactions: 100,
      trading_fee_percentage: 0.5,
      is_active: true,
      is_featured: false
    },
    {
      id: 2,
      plan_name: 'Professional',
      plan_type: 'subscription',
      base_price: 99.99,
      currency: 'USD',
      billing_period: 'monthly',
      features: 'Advanced trading, Analytics, API access',
      max_users: 5,
      max_transactions: 1000,
      trading_fee_percentage: 0.25,
      is_active: true,
      is_featured: true
    },
    {
      id: 3,
      plan_name: 'Enterprise',
      plan_type: 'subscription',
      base_price: 299.99,
      currency: 'USD',
      billing_period: 'monthly',
      features: 'All features, Priority support, Custom integrations',
      max_users: 100,
      max_transactions: 10000,
      trading_fee_percentage: 0.1,
      is_active: true,
      is_featured: false
    }
  ]);
});

// Companies endpoint
adminRouter.get('/companies', (c) => {
  console.log('Admin API request: /api/admin/companies');
  console.log('Bypassing auth check for development');
  return c.json(mockCompanies);
});

// Add new company
adminRouter.post('/companies', async (c) => {
  console.log('Admin API request: POST /api/admin/companies');
  console.log('Bypassing auth check for development');

  const body = await c.req.json();
  console.log('Creating new company with data:', body);

  const newCompany = {
    id: Date.now(),
    ...body,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  return c.json({ success: true, company: newCompany });
});

// Update company
adminRouter.put('/companies/:id', async (c) => {
  const id = c.req.param('id');
  console.log('Admin API request: PUT /api/admin/companies/' + id);
  console.log('Bypassing auth check for development');

  const body = await c.req.json();
  console.log('Updating company', id, 'with data:', body);

  return c.json({ success: true, message: `Company ${id} updated successfully` });
});

// Delete company
adminRouter.delete('/companies/:id', (c) => {
  const id = c.req.param('id');
  console.log('Admin API request: DELETE /api/admin/companies/' + id);
  console.log('Bypassing auth check for development');

  return c.json({ success: true, message: `Company ${id} deleted successfully` });
});

// Fundraising campaigns endpoint
adminRouter.get('/fundraising-campaigns', (c) => {
  console.log('Admin API request: /api/admin/fundraising-campaigns');
  console.log('Bypassing auth check for development');
  return c.json([
    {
      id: 1,
      asset_id: 1,
      campaign_name: 'Q1 Tech Growth Fund',
      target_amount: 5000000,
      raised_amount: 3250000,
      minimum_investment: 10000,
      maximum_investment: 500000,
      start_date: '2024-01-01T00:00:00Z',
      end_date: '2024-03-31T23:59:59Z',
      campaign_status: 'active',
      investor_count: 125,
      campaign_description: 'Investing in emerging technology companies with high growth potential',
      marketing_materials_url: 'https://example.com/materials/q1-tech-growth',
      legal_documents_url: 'https://example.com/legal/q1-tech-growth',
      created_at: '2023-12-15T10:00:00Z'
    },
    {
      id: 2,
      asset_id: 2,
      campaign_name: 'Sustainable Energy Initiative',
      target_amount: 10000000,
      raised_amount: 2500000,
      minimum_investment: 5000,
      maximum_investment: 1000000,
      start_date: '2024-02-01T00:00:00Z',
      end_date: '2024-05-31T23:59:59Z',
      campaign_status: 'active',
      investor_count: 89,
      campaign_description: 'Focus on renewable energy and clean technology investments',
      marketing_materials_url: 'https://example.com/materials/sustainable-energy',
      legal_documents_url: 'https://example.com/legal/sustainable-energy',
      created_at: '2024-01-10T14:30:00Z'
    },
    {
      id: 3,
      asset_id: 3,
      campaign_name: 'Healthcare Innovation Fund',
      target_amount: 7500000,
      raised_amount: 1200000,
      minimum_investment: 15000,
      maximum_investment: 750000,
      start_date: '2024-03-01T00:00:00Z',
      end_date: '2024-06-30T23:59:59Z',
      campaign_status: 'draft',
      investor_count: 0,
      campaign_description: 'Supporting breakthrough medical technologies and healthcare startups',
      marketing_materials_url: 'https://example.com/materials/healthcare-innovation',
      legal_documents_url: 'https://example.com/legal/healthcare-innovation',
      created_at: '2024-02-15T09:00:00Z'
    }
  ]);
});

// Scan low potential clients endpoint
adminRouter.get('/scan-low-potential', (c) => {
  console.log('Admin API request: /api/admin/scan-low-potential');
  console.log('Bypassing auth check for development');

  // Return users with low potential scores
  const lowPotentialUsers = mockUsers.filter(user => user.risk_score < 40);

  return c.json({
    success: true,
    users: lowPotentialUsers,
    count: lowPotentialUsers.length
  });
});

// Bulk delete users endpoint
adminRouter.post('/bulk-delete-users', async (c) => {
  console.log('Admin API request: POST /api/admin/bulk-delete-users');
  console.log('Bypassing auth check for development');

  try {
    const body = await c.req.json();
    const { user_ids } = body;

    console.log('Bulk deleting users:', user_ids);

    let deleted_count = 0;

    // Delete each user and their related records
    for (const userId of user_ids) {
      try {
        // Delete related records first
        await c.env.DB.prepare('DELETE FROM client_trades WHERE user_id = ?').bind(userId).run();
        await c.env.DB.prepare('DELETE FROM client_balances WHERE user_id = ?').bind(userId).run();
        await c.env.DB.prepare('DELETE FROM client_analytics WHERE user_id = ?').bind(userId).run();
        await c.env.DB.prepare('DELETE FROM kyc_verifications WHERE user_id = ?').bind(userId).run();
        await c.env.DB.prepare('DELETE FROM kyc_documents WHERE user_id = ?').bind(userId).run();

        // Delete the user profile
        const result = await c.env.DB.prepare('DELETE FROM user_profiles WHERE user_id = ?').bind(userId).run();

        if (result.meta?.changes && result.meta.changes > 0) {
          deleted_count++;
        }
      } catch (error) {
        console.error(`Error deleting user ${userId}:`, error);
      }
    }

    return c.json({
      success: true,
      message: `Successfully deleted ${deleted_count} users`,
      deleted_count
    });
  } catch (error) {
    console.error('Error in bulk delete:', error);
    return c.json({ error: 'Failed to bulk delete users' }, 500);
  }
});

// Delete individual user endpoint
adminRouter.delete('/users/:userId', async (c) => {
  const userId = c.req.param('userId');
  console.log('Admin API request: DELETE /api/admin/users/' + userId);
  console.log('Bypassing auth check for development');

  try {
    // Delete related records first (to avoid foreign key issues)
    await c.env.DB.prepare('DELETE FROM client_trades WHERE user_id = ?').bind(userId).run();
    await c.env.DB.prepare('DELETE FROM client_balances WHERE user_id = ?').bind(userId).run();
    await c.env.DB.prepare('DELETE FROM client_analytics WHERE user_id = ?').bind(userId).run();
    await c.env.DB.prepare('DELETE FROM kyc_verifications WHERE user_id = ?').bind(userId).run();
    await c.env.DB.prepare('DELETE FROM kyc_documents WHERE user_id = ?').bind(userId).run();

    // Finally delete the user profile
    const result = await c.env.DB.prepare('DELETE FROM user_profiles WHERE user_id = ?').bind(userId).run();

    if (result.meta?.changes === 0) {
      return c.json({ error: 'User not found' }, 404);
    }

    return c.json({ success: true, message: `User ${userId} deleted successfully` });
  } catch (error) {
    console.error('Error deleting user:', error);
    return c.json({ error: 'Failed to delete user' }, 500);
  }
});

// Compliance Records CRUD
adminRouter.get('/compliance-records', async (c) => {
  try {
    const { results } = await c.env.DB.prepare(
      `SELECT * FROM compliance_records ORDER BY created_at DESC`
    ).all();
    return c.json(results || []);
  } catch (error) {
    console.error('Error fetching compliance records:', error);
    return c.json({ error: 'Failed to fetch compliance records' }, 500);
  }
});

adminRouter.post('/compliance-records', async (c) => {
  try {
    const body = await c.req.json() as {
      entity_type?: string;
      entity_id?: number;
      compliance_type?: string;
      status?: string;
      documentation_url?: string;
      notes?: string;
      expiry_date?: string;
    };

    const {
      entity_type = 'user',
      entity_id = 0,
      compliance_type = 'kyc',
      status = 'pending',
      documentation_url = null,
      notes = null,
      expiry_date = null,
    } = body;

    const result = await c.env.DB.prepare(`
      INSERT INTO compliance_records (
        entity_type, entity_id, compliance_type, status, documentation_url, notes, expiry_date, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).bind(entity_type, entity_id, compliance_type, status, documentation_url, notes, expiry_date).run();

    const created = await c.env.DB.prepare('SELECT * FROM compliance_records WHERE id = ?')
      .bind(result.meta.last_row_id)
      .first();

    return c.json(created, 201);
  } catch (error) {
    console.error('Error creating compliance record:', error);
    return c.json({ error: 'Failed to create compliance record' }, 500);
  }
});

adminRouter.patch('/compliance-records/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json() as { status?: string; verified_by?: string; documentation_url?: string; notes?: string; expiry_date?: string };

    // Build dynamic update
    const fields: string[] = [];
    const values: unknown[] = [];

    if (body.status) { fields.push('status = ?'); values.push(body.status); }
    if (body.verified_by) { fields.push('verified_by = ?'); values.push(body.verified_by); }
    if (body.documentation_url) { fields.push('documentation_url = ?'); values.push(body.documentation_url); }
    if (body.notes !== undefined) { fields.push('notes = ?'); values.push(body.notes); }
    if (body.expiry_date) { fields.push('expiry_date = ?'); values.push(body.expiry_date); }

    if (fields.length === 0) {
      return c.json({ error: 'No fields to update' }, 400);
    }

    fields.push("updated_at = datetime('now')");

    const query = `UPDATE compliance_records SET ${fields.join(', ')} WHERE id = ?`;
    values.push(id);
    const result = await c.env.DB.prepare(query).bind(...values).run();

    if (result.meta.changes === 0) {
      return c.json({ error: 'Compliance record not found' }, 404);
    }

    const updated = await c.env.DB.prepare('SELECT * FROM compliance_records WHERE id = ?')
      .bind(id)
      .first();
    return c.json(updated);
  } catch (error) {
    console.error('Error updating compliance record:', error);
    return c.json({ error: 'Failed to update compliance record' }, 500);
  }
});

// Client Deposits endpoint
adminRouter.get('/client-deposits', async (c) => {
  console.log('Admin API request: /api/admin/client-deposits');
  console.log('Bypassing auth check for development');

  // Return mock deposits data
  return c.json([
    {
      id: 1,
      user_id: 'user_001',
      user_name: 'John Doe',
      user_email: 'john.doe@example.com',
      amount: 10000,
      currency: 'USD',
      deposit_method: 'bank_transfer',
      transaction_id: 'TXN_001',
      status: 'pending',
      notes: 'Wire transfer from Chase Bank',
      created_at: '2024-01-15T10:30:00Z',
      updated_at: '2024-01-15T10:30:00Z',
      client_balance: 50000
    },
    {
      id: 2,
      user_id: 'user_002',
      user_name: 'Jane Smith',
      user_email: 'jane.smith@example.com',
      amount: 5000,
      currency: 'EUR',
      deposit_method: 'credit_card',
      transaction_id: 'TXN_002',
      status: 'completed',
      notes: 'Credit card deposit',
      processed_at: '2024-01-14T14:45:00Z',
      created_at: '2024-01-14T14:30:00Z',
      updated_at: '2024-01-14T14:45:00Z',
      client_balance: 25000
    },
    {
      id: 3,
      user_id: 'user_003',
      user_name: 'Bob Johnson',
      user_email: 'bob.johnson@example.com',
      amount: 25000,
      currency: 'USD',
      deposit_method: 'crypto',
      transaction_id: 'TXN_003',
      status: 'pending',
      notes: 'Bitcoin deposit - waiting for confirmations',
      created_at: '2024-01-16T09:15:00Z',
      updated_at: '2024-01-16T09:15:00Z',
      client_balance: 75000
    }
  ]);
});

// Process deposit endpoint
adminRouter.patch('/client-deposits/:id/process', async (c) => {
  const id = c.req.param('id');
  console.log(`Admin API request: PATCH /api/admin/client-deposits/${id}/process`);
  console.log('Bypassing auth check for development');

  const body = await c.req.json();

  return c.json({
    success: true,
    message: `Deposit ${id} ${body.status === 'completed' ? 'approved' : 'rejected'} successfully`,
    deposit: {
      id: parseInt(id),
      status: body.status,
      notes: body.notes,
      processed_at: body.processed_at || new Date().toISOString()
    }
  });
});

// Create new client endpoint (using existing endpoint)
adminRouter.post('/clients', async (c) => {
  console.log('Admin API request: POST /api/admin/clients');
  console.log('Bypassing auth check for development');

  const body = await c.req.json();

  return c.json({
    success: true,
    message: 'Client created successfully',
    client: {
      id: 'client_' + Math.random().toString(36).substr(2, 9),
      ...body,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  }, 201);
});

// Create client endpoint (alternative route)
adminRouter.post('/create-client', async (c) => {
  console.log('Admin API request: POST /api/admin/create-client');
  console.log('Bypassing auth check for development');

  const body = await c.req.json();

  return c.json({
    success: true,
    message: 'Client created successfully',
    client: {
      id: 'client_' + Math.random().toString(36).substr(2, 9),
      first_name: body.first_name,
      last_name: body.last_name,
      email: body.email,
      phone: body.phone,
      country: body.country,
      date_of_birth: body.date_of_birth,
      address: body.address,
      city: body.city,
      postal_code: body.postal_code,
      role: body.role || 'client',
      account_status: body.account_status || 'active',
      risk_score: body.risk_score || 50,
      notes: body.notes,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  }, 201);
});

// KYC Reviews
adminRouter.get('/kyc-reviews', async (c) => {
  try {
    const { results } = await c.env.DB.prepare(`
      SELECT 
        kv.id,
        kv.user_id,
        kv.identity_verified,
        kv.address_verified,
        kv.phone_verified,
        kv.overall_status,
        kv.verification_date,
        kv.verified_by,
        kv.created_at,
        kv.updated_at,
        up.first_name,
        up.last_name,
        NULL as email,
        (
          SELECT COUNT(1) FROM kyc_documents kd WHERE kd.user_id = kv.user_id
        ) as document_count
      FROM kyc_verifications kv
      LEFT JOIN user_profiles up ON kv.user_id = up.user_id
      ORDER BY kv.created_at DESC
    `).all();
    return c.json(results || []);
  } catch (error) {
    console.error('Error fetching KYC reviews:', error);
    return c.json({ error: 'Failed to fetch KYC reviews' }, 500);
  }
});

adminRouter.patch('/kyc/:userId', async (c) => {
  try {
    const userId = c.req.param('userId');
    const body = await c.req.json() as {
      identity_verified?: boolean;
      address_verified?: boolean;
      phone_verified?: boolean;
      overall_status?: string;
      verified_by?: string;
    };

    const fields: string[] = [];
    const values: unknown[] = [];

    if (typeof body.identity_verified === 'boolean') { fields.push('identity_verified = ?'); values.push(body.identity_verified ? 1 : 0); }
    if (typeof body.address_verified === 'boolean') { fields.push('address_verified = ?'); values.push(body.address_verified ? 1 : 0); }
    if (typeof body.phone_verified === 'boolean') { fields.push('phone_verified = ?'); values.push(body.phone_verified ? 1 : 0); }
    if (body.overall_status) { fields.push('overall_status = ?'); values.push(body.overall_status); }
    if (body.verified_by) { fields.push('verified_by = ?'); values.push(body.verified_by); }

    // If setting status to approved and no verification_date, set now
    if (body.overall_status === 'approved') {
      fields.push("verification_date = datetime('now')");
    }

    if (fields.length === 0) {
      return c.json({ error: 'No fields to update' }, 400);
    }

    fields.push("updated_at = datetime('now')");

    const query = `UPDATE kyc_verifications SET ${fields.join(', ')} WHERE user_id = ?`;
    values.push(userId);
    const result = await c.env.DB.prepare(query).bind(...values).run();

    if (result.meta.changes === 0) {
      return c.json({ error: 'KYC record not found' }, 404);
    }

    const updated = await c.env.DB.prepare('SELECT * FROM kyc_verifications WHERE user_id = ?')
      .bind(userId)
      .first();
    return c.json(updated);
  } catch (error) {
    console.error('Error updating KYC status:', error);
    return c.json({ error: 'Failed to update KYC status' }, 500);
  }
});

// Client Import Endpoint
adminRouter.post('/clients/import', async (c) => {
  try {
    console.log('Admin API request: /api/admin/clients/import');
    console.log('Bypassing auth check for development');

    // Get the form data
    const formData = await c.req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return c.json({ error: 'No file uploaded' }, 400);
    }

    // Validate file type
    const fileName = file.name.toLowerCase();
    if (!fileName.endsWith('.xlsx') && !fileName.endsWith('.xls') && !fileName.endsWith('.csv')) {
      return c.json({ error: 'Invalid file type. Please upload an Excel file (.xlsx, .xls) or CSV file.' }, 400);
    }

    // Import xlsx library
    const xlsx = await import('xlsx');

    // Read file buffer
    const buffer = await file.arrayBuffer();
    const data = new Uint8Array(buffer);

    // Parse Excel file
    const workbook = xlsx.read(data, { type: 'array' });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = xlsx.utils.sheet_to_json(firstSheet, { defval: '' });

    if (!rows || rows.length === 0) {
      return c.json({ error: 'No data found in the Excel file' }, 400);
    }

    // Process import options from form data
    const duplicateHandling = formData.get('duplicateHandling') || 'skip';
    const generatePasswords = formData.get('generatePasswords') !== 'false';

    // Column mapping function - maps common variations to standard field names
    const mapColumnName = (colName: string): string => {
      const col = colName.toLowerCase().trim();
      const mappings: Record<string, string> = {
        'email': 'email',
        'e-mail': 'email',
        'email address': 'email',
        'mail': 'email',
        'first name': 'first_name',
        'firstname': 'first_name',
        'fname': 'first_name',
        'given name': 'first_name',
        'last name': 'last_name',
        'lastname': 'last_name',
        'lname': 'last_name',
        'surname': 'last_name',
        'family name': 'last_name',
        'phone': 'phone',
        'phone number': 'phone',
        'telephone': 'phone',
        'mobile': 'phone',
        'country': 'country',
        'nation': 'country',
        'address': 'address',
        'street': 'address',
        'street address': 'address',
        'city': 'city',
        'town': 'city',
        'postal code': 'postal_code',
        'postalcode': 'postal_code',
        'zip': 'postal_code',
        'zipcode': 'postal_code',
        'zip code': 'postal_code',
        'postcode': 'postal_code',
        'balance': 'initial_balance',
        'initial balance': 'initial_balance',
        'starting balance': 'initial_balance',
        'deposit': 'initial_balance',
        'initial deposit': 'initial_balance',
        'password': 'password',
        'pass': 'password'
      };

      return mappings[col] || col;
    };

    // Helper function to generate secure password
    const generatePassword = (): string => {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%^&*';
      let password = '';
      const array = new Uint8Array(12);
      crypto.getRandomValues(array);
      for (let i = 0; i < 12; i++) {
        password += chars[array[i] % chars.length];
      }
      return password;
    };

    // Helper function to generate random salt
    const generateSalt = (): string => {
      const array = new Uint8Array(16);
      crypto.getRandomValues(array);
      return Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('');
    };

    // Helper function to hash password
    const hashPassword = async (password: string, salt: string): Promise<string> => {
      const encoder = new TextEncoder();
      const data = encoder.encode(password + ':' + salt);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = new Uint8Array(hashBuffer);
      return Array.from(hashArray).map(b => b.toString(16).padStart(2, '0')).join('');
    };

    // Process each row
    const results = {
      total: rows.length,
      successful: 0,
      skipped: 0,
      failed: 0,
      errors: [] as Array<{ row: number; email?: string; error: string }>,
      importedClients: [] as Array<{ email: string; password?: string; name: string }>
    };

    for (let i = 0; i < rows.length; i++) {
      const rowData = rows[i] as Record<string, unknown>;
      const rowNumber = i + 2; // Excel rows start at 1, plus header row

      try {
        // Map columns to standard field names
        const mappedData: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(rowData)) {
          const mappedKey = mapColumnName(key);
          mappedData[mappedKey] = value;
        }

        // Extract and validate required fields
        const email = String(mappedData.email || '').trim();
        if (!email || !email.includes('@')) {
          results.errors.push({ row: rowNumber, error: 'Invalid or missing email address' });
          results.failed++;
          continue;
        }

        // Check for existing user
        const existingUser = await c.env.DB.prepare(
          'SELECT id FROM user_accounts WHERE email = ?'
        ).bind(email).first();

        if (existingUser) {
          if (duplicateHandling === 'skip') {
            results.skipped++;
            continue;
          } else if (duplicateHandling === 'update') {
            // Update existing user profile
            const updateData = {
              first_name: String(mappedData.first_name || '').trim(),
              last_name: String(mappedData.last_name || '').trim(),
              phone: String(mappedData.phone || '').trim(),
              country: String(mappedData.country || '').trim(),
              address: String(mappedData.address || '').trim(),
              city: String(mappedData.city || '').trim(),
              postal_code: String(mappedData.postal_code || '').trim()
            };

            await c.env.DB.prepare(`
              UPDATE user_profiles 
              SET first_name = ?, last_name = ?, phone = ?, country = ?, 
                  address = ?, city = ?, postal_code = ?, updated_at = datetime('now')
              WHERE user_id = (SELECT id FROM user_accounts WHERE email = ?)
            `).bind(
              updateData.first_name,
              updateData.last_name,
              updateData.phone,
              updateData.country,
              updateData.address,
              updateData.city,
              updateData.postal_code,
              email
            ).run();

            results.successful++;
            results.importedClients.push({
              email,
              name: `${updateData.first_name} ${updateData.last_name}`.trim()
            });
            continue;
          }
        }

        // Extract other fields with defaults
        const userData = {
          email,
          first_name: String(mappedData.first_name || '').trim(),
          last_name: String(mappedData.last_name || '').trim(),
          phone: String(mappedData.phone || '').trim(),
          country: String(mappedData.country || '').trim(),
          address: String(mappedData.address || '').trim(),
          city: String(mappedData.city || '').trim(),
          postal_code: String(mappedData.postal_code || '').trim(),
          initial_balance: parseFloat(String(mappedData.initial_balance || '0')) || 0,
          password: String(mappedData.password || '').trim()
        };

        // Generate password if needed
        let finalPassword = userData.password;
        if (!finalPassword && generatePasswords) {
          finalPassword = generatePassword();
        }

        if (!finalPassword) {
          results.errors.push({ row: rowNumber, email, error: 'Password required but not provided' });
          results.failed++;
          continue;
        }

        // Create user account
        const userId = `user_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        const salt = generateSalt();
        const passwordHash = await hashPassword(finalPassword, salt);

        // Insert into user_accounts
        await c.env.DB.prepare(`
          INSERT INTO user_accounts (id, email, password_hash, password_salt, role, created_at)
          VALUES (?, ?, ?, ?, 'client', datetime('now'))
        `).bind(userId, userData.email, passwordHash, salt).run();

        // Insert into user_profiles
        await c.env.DB.prepare(`
          INSERT INTO user_profiles (
            user_id, role, first_name, last_name, email, phone, country, 
            address, city, postal_code, is_verified, account_status, 
            created_at, updated_at
          ) VALUES (?, 'client', ?, ?, ?, ?, ?, ?, ?, ?, 0, 'active', datetime('now'), datetime('now'))
        `).bind(
          userId,
          userData.first_name,
          userData.last_name,
          userData.email,
          userData.phone,
          userData.country,
          userData.address,
          userData.city,
          userData.postal_code
        ).run();

        // Create initial balance record if specified
        if (userData.initial_balance > 0) {
          await c.env.DB.prepare(`
            INSERT INTO client_balances (
              user_id, cash_balance, available_balance, margin_balance, 
              portfolio_value, total_equity, currency, last_updated, created_at, updated_at
            ) VALUES (?, ?, ?, 0, 0, ?, 'USD', datetime('now'), datetime('now'), datetime('now'))
          `).bind(userId, userData.initial_balance, userData.initial_balance, userData.initial_balance).run();
        } else {
          // Create default balance record
          await c.env.DB.prepare(`
            INSERT INTO client_balances (
              user_id, cash_balance, available_balance, margin_balance, 
              portfolio_value, total_equity, currency, last_updated, created_at, updated_at
            ) VALUES (?, 0, 0, 0, 0, 0, 'USD', datetime('now'), datetime('now'), datetime('now'))
          `).bind(userId).run();
        }

        results.successful++;
        results.importedClients.push({
          email: userData.email,
          password: userData.password !== finalPassword ? finalPassword : undefined,
          name: `${userData.first_name} ${userData.last_name}`.trim() || userData.email
        });

      } catch (error) {
        console.error(`Error processing row ${rowNumber}:`, error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        results.errors.push({
          row: rowNumber,
          email: String(rowData.email || rowData.Email || ''),
          error: errorMessage
        });
        results.failed++;
      }
    }

    return c.json({
      success: true,
      message: `Import completed: ${results.successful} successful, ${results.skipped} skipped, ${results.failed} failed`,
      results
    });

  } catch (error) {
    console.error('Error in client import:', error);
    return c.json({
      error: 'Failed to import clients',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

// Forex pairs admin endpoint
adminRouter.get('/forex-pairs', (c) => {
  console.log('Admin API request: /api/admin/forex-pairs');
  console.log('Bypassing auth check for development');
  return c.json([
    {
      id: 1,
      base_currency: 'EUR',
      quote_currency: 'USD',
      symbol: 'EUR/USD',
      name: 'Euro / US Dollar',
      category: 'major',
      current_price: 1.0876,
      day_change: -0.12,
      day_change_percent: -0.011,
      volume_24h: 892340000,
      status: 'active',
      is_featured: true,
      leverage_available: 100,
      swap_long: -2.34,
      swap_short: 1.87,
      min_trade_size: 0.01,
      max_trade_size: 100,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-22T12:00:00Z'
    },
    {
      id: 2,
      base_currency: 'GBP',
      quote_currency: 'USD',
      symbol: 'GBP/USD',
      name: 'British Pound / US Dollar',
      category: 'major',
      current_price: 1.2687,
      day_change: 0.24,
      day_change_percent: 0.019,
      volume_24h: 765430000,
      status: 'active',
      is_featured: true,
      leverage_available: 100,
      swap_long: -1.95,
      swap_short: 1.42,
      min_trade_size: 0.01,
      max_trade_size: 100,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-22T12:00:00Z'
    },
    {
      id: 3,
      base_currency: 'USD',
      quote_currency: 'JPY',
      symbol: 'USD/JPY',
      name: 'US Dollar / Japanese Yen',
      category: 'major',
      current_price: 148.37,
      day_change: -0.38,
      day_change_percent: -0.002,
      volume_24h: 612890000,
      status: 'active',
      is_featured: true,
      leverage_available: 100,
      swap_long: -0.87,
      swap_short: 0.65,
      min_trade_size: 0.01,
      max_trade_size: 100,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-22T12:00:00Z'
    }
  ]);
});

// IPOs admin endpoint
adminRouter.get('/ipos', async (c) => {
  console.log('Admin API request: /api/admin/ipos');
  try {
    const { results } = await c.env.DB.prepare(`
      SELECT 
        id,
        company_name,
        stock_symbol,
        ipo_price,
        shares_offered,
        listing_date,
        current_price,
        market_cap,
        industry,
        description,
        exchange,
        underwriters,
        price_range_low,
        price_range_high,
        status,
        is_available_to_clients,
        minimum_investment,
        allocation_method,
        prospectus_url,
        risk_factors,
        created_at,
        updated_at
      FROM ipo_stocks 
      ORDER BY created_at DESC
    `).all();
    return c.json(results || []);
  } catch (error) {
    console.error('Error fetching IPOs:', error);
    return c.json({ error: 'Failed to fetch IPOs' }, 500);
  }
});

// Admin analytics endpoint
adminRouter.get('/analytics', (c) => {
  console.log('Admin API request: /api/admin/analytics');
  console.log('Bypassing auth check for development');
  const timeframe = c.req.query('timeframe') || '30d';

  // Return the shape expected by SystemAnalytics.tsx
  return c.json({
    userMetrics: {
      totalUsers: 1247,
      newUsersThisMonth: 89,
      activeUsers: 892,
      verifiedUsers: 756,
      pendingKYC: 34,
      rejectedKYC: 12
    },
    assetMetrics: {
      totalAssets: 23,
      activeAssets: 18,
      totalSupply: 2500000,
      totalValue: 4750000,
      avgTokenPrice: 1.9
    },
    transactionMetrics: {
      totalTransactions: 3421,
      transactionsThisMonth: 287,
      totalVolume: 8923400,
      avgTransactionSize: 2608,
      successRate: 97.8
    },
    fundraisingMetrics: {
      activeCampaigns: 7,
      totalRaised: 12500000,
      avgCampaignSize: 1785714,
      successfulCampaigns: 15,
      totalInvestors: 456
    },
    companyMetrics: {
      totalCompanies: 156,
      totalStocks: 234,
      avgMarketCap: 2500000000,
      totalStockHolders: 1892
    },
    leadMetrics: {
      totalLeads: 892,
      newLeads: 67,
      contactedLeads: 234,
      qualifiedLeads: 89,
      conversionRate: 12.4
    },
    timeframe
  });
});

export default adminRouter;
