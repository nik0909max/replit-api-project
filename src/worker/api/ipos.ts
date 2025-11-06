import { Hono } from 'hono';
import type { Context, Next } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { logger } from 'hono/logger';
import { getCookie } from 'hono/cookie';
import { z } from 'zod';

type Bindings = {
  DB: D1Database;
};

type AdminUser = {
  id: string;
  email?: string;
  google_sub?: string;
  google_user_data?: {
    email?: string;
    email_verified?: boolean;
    family_name?: string;
    given_name?: string;
    name?: string;
    picture?: string | null;
    sub?: string;
  };
  last_signed_in_at?: string;
  created_at?: string;
  updated_at?: string;
};

const app = new Hono<{ Bindings: Bindings; Variables: { user?: AdminUser } }>();

// Add logger middleware for better debugging and stability
app.use('*', logger());

// Admin session middleware
const adminSessionMiddleware = async (
  c: Context<{ Bindings: Bindings; Variables: { user?: AdminUser } }>,
  next: Next
) => {
  const adminSession = getCookie(c, 'admin_session');
  const userAuthenticated = getCookie(c, 'user_authenticated');
  const userDataCookie = getCookie(c, 'user_data');

  console.log('Admin middleware check:', {
    adminSession: !!adminSession,
    userAuthenticated: userAuthenticated,
    userDataCookie: !!userDataCookie,
    allCookies: c.req.header('Cookie')
  });

  try {
    // Check for admin session
    if (adminSession) {
      const [userId, email] = adminSession.split(':');
      const adminEmails = ['admin@admin', 'nikana@niki.us'];
     
      if (adminEmails.includes(email?.toLowerCase())) {
        let profile = await c.env.DB.prepare(
          "SELECT * FROM user_profiles WHERE user_id = ?"
        ).bind(userId).first();
       
        // Create profile if it doesn't exist
        if (!profile) {
          console.log('Creating missing admin profile');
          await c.env.DB.prepare(
            `INSERT INTO user_profiles (user_id, role, first_name, last_name, is_verified, created_at, updated_at)
             VALUES (?, 'admin', 'System', 'Administrator', 1, datetime('now'), datetime('now'))`
          ).bind(userId).run();
         
          profile = await c.env.DB.prepare(
            "SELECT * FROM user_profiles WHERE user_id = ?"
          ).bind(userId).first();
        }
       
        if (profile) {
          // Create a MochaUser-compatible object for admin
          const adminUser = {
            id: userId,
            email: email,
            google_sub: 'admin',
            google_user_data: {
              email: email,
              email_verified: true,
              family_name: profile.last_name || 'Administrator',
              given_name: profile.first_name || 'System',
              name: `${profile.first_name} ${profile.last_name}`,
              picture: null,
              sub: 'admin'
            },
            last_signed_in_at: new Date().toISOString(),
            created_at: profile.created_at as string,
            updated_at: profile.updated_at as string
          };
         
          console.log('Admin user set in context:', adminUser);
          c.set('user', adminUser);
          return await next();
        }
      }
    }
   
    // Check for user_authenticated cookie as fallback
    if (userAuthenticated === 'true' && userDataCookie) {
      try {
        const userData = JSON.parse(decodeURIComponent(userDataCookie));
        const adminEmails = ['admin@admin.co', 'nikana@niki.us'];
       
        if (adminEmails.includes(userData.email?.toLowerCase()) && userData.authenticated) {
          // Find admin profile in database
          let profile = await c.env.DB.prepare(
            "SELECT * FROM user_profiles WHERE role = 'admin' AND (first_name = 'Management' OR first_name = 'System') ORDER BY created_at DESC LIMIT 1"
          ).first();
         
          if (!profile) {
            // Try to find any admin user
            profile = await c.env.DB.prepare(
              "SELECT * FROM user_profiles WHERE role = 'admin' ORDER BY created_at DESC LIMIT 1"
            ).first();
          }
         
          if (!profile) {
            const adminUserId = `admin_${Date.now()}`;
            await c.env.DB.prepare(
              `INSERT INTO user_profiles (user_id, role, first_name, last_name, is_verified, created_at, updated_at)
               VALUES (?, 'admin', 'Management', 'User', 1, datetime('now'), datetime('now'))`
            ).bind(adminUserId).run();
           
            profile = await c.env.DB.prepare(
              "SELECT * FROM user_profiles WHERE user_id = ?"
            ).bind(adminUserId).first();
          }
         
          if (profile) {
            const adminUser = {
              id: profile.user_id as string,
              email: userData.email,
              google_sub: 'admin',
              google_user_data: {
                email: userData.email,
                email_verified: true,
                family_name: profile.last_name,
                given_name: profile.first_name,
                name: `${profile.first_name} ${profile.last_name}`,
                picture: null,
                sub: 'admin'
              },
              last_signed_in_at: new Date().toISOString(),
              created_at: profile.created_at,
              updated_at: profile.updated_at
            };
           
            console.log('Admin user set from cookie data:', adminUser);
            c.set('user', adminUser);
            return await next();
          }
        }
      } catch (error) {
        console.error('Error parsing user data cookie:', error);
      }
    }
  } catch (error) {
    console.error('Admin middleware error:', error);
  }
 
  return c.json({ error: 'Unauthorized' }, 401);
};

const IPOSchema = z.object({
  ticker: z.string().min(1).max(10),
  name: z.string().min(1).max(255),
  offeringPrice: z.number().positive(),
  sharesOffered: z.number().int().positive(),
  listingDate: z.string().min(1), // Accept date string and convert to datetime
});

const FullIPOSchema = IPOSchema.extend({
  currentPrice: z.number().nonnegative().optional(),
  marketCap: z.number().nonnegative().optional(),
  industry: z.string().max(100).optional(),
  description: z.string().max(1000).optional(),
  exchange: z.string().max(20).optional(),
  underwriters: z.string().max(500).optional(),
  priceRangeLow: z.number().optional(),
  priceRangeHigh: z.number().optional(),
  status: z.enum(['upcoming', 'active', 'completed', 'cancelled']).optional(),
  isAvailableToClients: z.boolean().optional(),
  minimumInvestment: z.number().nonnegative().optional().nullable(),
  allocationMethod: z.enum(['fcfs', 'pro_rata', 'discretionary']).optional(),
  prospectusUrl: z.string().url().optional().or(z.literal('').transform(() => undefined)),
  riskFactors: z.string().optional(),
});

const IdParamSchema = z.object({
  id: z.string().regex(/^\d+$/, 'ID must be a positive integer'),
});

const StatusSchema = z.object({
  status: z.enum(['upcoming', 'active', 'completed', 'cancelled']),
});

const fieldMap: Record<string, string> = {
  name: 'company_name',
  ticker: 'stock_symbol',
  offeringPrice: 'ipo_price',
  sharesOffered: 'shares_offered',
  listingDate: 'listing_date',
  currentPrice: 'current_price',
  marketCap: 'market_cap',
  industry: 'industry',
  description: 'description',
  exchange: 'exchange',
  underwriters: 'underwriters',
  priceRangeLow: 'price_range_low',
  priceRangeHigh: 'price_range_high',
  status: 'status',
  isAvailableToClients: 'is_available_to_clients',
  minimumInvestment: 'minimum_investment',
  allocationMethod: 'allocation_method',
  prospectusUrl: 'prospectus_url',
  riskFactors: 'risk_factors',
};

const fullSelect = `
  SELECT
    id,
    company_name as name,
    stock_symbol as ticker,
    ipo_price as offeringPrice,
    shares_offered as sharesOffered,
    listing_date as listingDate,
    current_price as currentPrice,
    market_cap as marketCap,
    industry,
    description,
    exchange,
    underwriters,
    price_range_low as priceRangeLow,
    price_range_high as priceRangeHigh,
    status,
    is_available_to_clients as isAvailableToClients,
    minimum_investment as minimumInvestment,
    allocation_method as allocationMethod,
    prospectus_url as prospectusUrl,
    risk_factors as riskFactors,
    created_at as createdAt,
    updated_at as updatedAt
  FROM ipo_stocks
`;

// Get all available IPOs (public)
app.get('/', async (c) => {
  try {
    const db = c.env.DB;
    const { results } = await db.prepare(`${fullSelect} WHERE is_available_to_clients = TRUE ORDER BY created_at DESC`).all();
    return c.json(results || []);
  } catch (error) {
    console.error('Error fetching IPOs:', error);
    return c.json({ error: 'Failed to fetch IPOs' }, 500);
  }
});

// Get single IPO by ID (public)
app.get('/:id', zValidator('param', IdParamSchema), async (c) => {
  try {
    const { id } = c.req.valid('param');
    const db = c.env.DB;
    const result = await db.prepare(`${fullSelect} WHERE id = ?`).bind(parseInt(id)).first();
    if (!result) {
      return c.json({ error: 'IPO not found' }, 404);
    }
    return c.json(result);
  } catch (error) {
    console.error('Error fetching IPO:', error);
    return c.json({ error: 'Failed to fetch IPO' }, 500);
  }
});

// Create new IPO (admin)
app.post('/', adminSessionMiddleware, zValidator('json', FullIPOSchema), async (c) => {
  try {
    const user = c.get('user');
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    const validatedData = c.req.valid('json');
    const db = c.env.DB;
    
    // Convert date to datetime format if needed
    let listingDateTime = validatedData.listingDate;
    if (listingDateTime && !listingDateTime.includes('T')) {
      listingDateTime = `${listingDateTime}T00:00:00.000Z`;
    }
    
    const result = await db.prepare(`
      INSERT INTO ipo_stocks (
        company_name, stock_symbol, ipo_price, shares_offered, listing_date,
        current_price, market_cap, industry, description, exchange,
        underwriters, price_range_low, price_range_high, status,
        is_available_to_clients, minimum_investment, allocation_method,
        prospectus_url, risk_factors, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, COALESCE(?, 'upcoming'),
        COALESCE(?, true), ?, COALESCE(?, 'fcfs'),
        ?, ?, datetime('now'), datetime('now')
      )
    `).bind(
      validatedData.name,
      validatedData.ticker, 
      validatedData.offeringPrice,
      validatedData.sharesOffered, 
      listingDateTime,
      validatedData.currentPrice ?? null, 
      validatedData.marketCap ?? null,
      validatedData.industry ?? null, 
      validatedData.description ?? null,
      validatedData.exchange ?? null,
      validatedData.underwriters ?? null, 
      validatedData.priceRangeLow ?? null,
      validatedData.priceRangeHigh ?? null, 
      validatedData.status ?? 'upcoming',
      validatedData.isAvailableToClients ?? true, 
      validatedData.minimumInvestment ?? 0,
      validatedData.allocationMethod ?? 'fcfs',
      validatedData.prospectusUrl ?? null, 
      validatedData.riskFactors ?? null
    ).run();

    if (!result.success) {
      throw new Error('Failed to create IPO');
    }

    const newIPO = await db.prepare(`${fullSelect} WHERE id = ?`).bind(result.meta.last_row_id).first();
    return c.json(newIPO, 201);
  } catch (error) {
    console.error('Error creating IPO:', error);
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Invalid input data', details: error.errors }, 400);
    }
    return c.json({ error: 'Failed to create IPO' }, 500);
  }
});

// Update IPO with optimistic locking (admin)
app.patch('/:id', adminSessionMiddleware, zValidator('param', IdParamSchema), zValidator('json', FullIPOSchema.partial()), async (c) => {
  try {
    const user = c.get('user');
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    const { id } = c.req.valid('param');
    const idNum = parseInt(id);
    const validatedData = c.req.valid('json');
    const db = c.env.DB;

    // Fetch current for optimistic locking
    const current = await db.prepare('SELECT updated_at FROM ipo_stocks WHERE id = ?').bind(idNum).first<{ updated_at: string }>();
    if (!current) {
      return c.json({ error: 'IPO not found' }, 404);
    }

    const setClauses: string[] = ['updated_at = datetime("now")'];
    const values: unknown[] = [];
    const fields = Object.keys(fieldMap);
    for (const field of fields) {
      if (validatedData[field as keyof typeof validatedData] !== undefined) {
        const col = fieldMap[field as keyof typeof fieldMap];
        setClauses.push(`${col} = ?`);
        
        let value = validatedData[field as keyof typeof validatedData];
        // Convert date to datetime format if needed for listingDate
        if (field === 'listingDate' && value && typeof value === 'string' && !value.includes('T')) {
          value = `${value}T00:00:00.000Z`;
        }
        
        values.push(value);
      }
    }

    if (setClauses.length === 1) { // Only timestamp
      const result = await db.prepare(`UPDATE ipo_stocks SET ${setClauses.join(', ')} WHERE id = ? AND updated_at = ?`).bind(idNum, current.updated_at).run();
      if (!result.success || result.meta.changes === 0) {
        return c.json({ error: 'Concurrent update detected. Please retry.' }, 409);
      }
    } else {
      const result = await db.prepare(`UPDATE ipo_stocks SET ${setClauses.join(', ')} WHERE id = ? AND updated_at = ?`).bind(...values, idNum, current.updated_at).run();
      if (!result.success || result.meta.changes === 0) {
        return c.json({ error: 'Concurrent update detected. Please retry.' }, 409);
      }
    }

    const updatedIPO = await db.prepare(`${fullSelect} WHERE id = ?`).bind(idNum).first();
    return c.json(updatedIPO);
  } catch (error) {
    console.error('Error updating IPO:', error);
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Invalid input data', details: error.errors }, 400);
    }
    return c.json({ error: 'Failed to update IPO' }, 500);
  }
});

// Delete IPO (admin)
app.delete('/:id', adminSessionMiddleware, zValidator('param', IdParamSchema), async (c) => {
  try {
    const user = c.get('user');
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    const { id } = c.req.valid('param');
    const idNum = parseInt(id);
    const db = c.env.DB;

    const existing = await db.prepare('SELECT id FROM ipo_stocks WHERE id = ?').bind(idNum).first();
    if (!existing) {
      return c.json({ error: 'IPO not found' }, 404);
    }

    const result = await db.prepare('DELETE FROM ipo_stocks WHERE id = ?').bind(idNum).run();
    if (!result.success) {
      return c.json({ error: 'Failed to delete IPO' }, 500);
    }

    return c.json({ message: 'IPO deleted successfully' });
  } catch (error) {
    console.error('Error deleting IPO:', error);
    return c.json({ error: 'Failed to delete IPO' }, 500);
  }
});

// Update IPO status (admin)
app.patch('/:id/status', adminSessionMiddleware, zValidator('param', IdParamSchema), zValidator('json', StatusSchema), async (c) => {
  try {
    const user = c.get('user');
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    const { id } = c.req.valid('param');
    const { status } = c.req.valid('json');
    const idNum = parseInt(id);
    const db = c.env.DB;

    const result = await db.prepare('UPDATE ipo_stocks SET status = ?, updated_at = datetime("now") WHERE id = ?').bind(status, idNum).run();
    if (!result.success || result.meta.changes === 0) {
      return c.json({ error: 'IPO not found or update failed' }, 404);
    }

    const updatedIPO = await db.prepare(`${fullSelect} WHERE id = ?`).bind(idNum).first();
    return c.json(updatedIPO);
  } catch (error) {
    console.error('Error updating IPO status:', error);
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Invalid input data', details: error.errors }, 400);
    }
    return c.json({ error: 'Failed to update IPO status' }, 500);
  }
});

export default app;
