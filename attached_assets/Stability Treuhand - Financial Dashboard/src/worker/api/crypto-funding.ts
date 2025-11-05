import { Hono } from 'hono';
import type { Context, Next } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { logger } from 'hono/logger';
import { getCookie } from 'hono/cookie';
import { z } from 'zod';

type Bindings = {
  DB: D1Database;
};

const app = new Hono<{ Bindings: Bindings; Variables: { user?: { id: string; email: string } } }>();

// Add logger middleware for better debugging and stability
app.use('*', logger());

// Admin session middleware
const adminSessionMiddleware = async (c: Context, next: Next) => {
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
      const adminEmails = ['admin@admin.co', 'nikana@niki.us'];
     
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

// Crypto Funding Management - Enhanced with validation and better error handling

const CryptoFundingSchema = z.object({
  funding_name: z.string().min(1).max(255),
  crypto_symbol: z.string().min(1).max(10),
  funding_type: z.enum(['investment', 'staking', 'liquidity', 'yield_farming']),
  total_amount: z.number().nonnegative().optional(),
  target_amount: z.number().positive(),
  price_per_unit: z.number().positive(),
  minimum_investment: z.number().nonnegative(),
  maximum_investment: z.number().nonnegative().optional(),
  apy_rate: z.number().nonnegative(),
  lock_period_days: z.number().int().nonnegative(),
  description: z.string().max(1000).optional(),
  risk_level: z.enum(['low', 'medium', 'high']),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
});

const CryptoFundingUpdateSchema = CryptoFundingSchema.partial().extend({
  target_amount: z.number().positive().optional(),
  price_per_unit: z.number().positive().optional(),
});

// Get crypto funding
app.get("/", adminSessionMiddleware, async (c) => {
  try {
    const user = c.get("user");
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    // Check if user is admin or support
    const isAdminEmail = user.email === 'admin@admin.co';
    const profile = await c.env.DB.prepare(
      "SELECT role FROM user_profiles WHERE user_id = ?"
    ).bind(user.id).first();
    if (!isAdminEmail && (!profile || (profile.role !== 'admin' && profile.role !== 'support'))) {
      return c.json({ error: "Unauthorized" }, 403);
    }

    const { results } = await c.env.DB.prepare(
      "SELECT * FROM crypto_funding ORDER BY created_at DESC"
    ).all();

    return c.json(results || []);
  } catch (error) {
    console.error("Error fetching crypto funding:", error);
    return c.json({ error: "Failed to fetch crypto funding" }, 500);
  }
});

// Create crypto funding
app.post("/", adminSessionMiddleware, zValidator('json', CryptoFundingSchema), async (c) => {
  try {
    const user = c.get("user") as { id: string; email: string } | undefined;
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    // Check if user is admin
    const isAdminEmail = user.email === 'admin@admin.co';
    const profile = await c.env.DB.prepare(
      "SELECT role FROM user_profiles WHERE user_id = ?"
    ).bind(user.id).first();
    if (!isAdminEmail && (!profile || profile.role !== 'admin')) {
      return c.json({ error: "Unauthorized" }, 403);
    }

    const fundingData = c.req.valid('json');

    const result = await c.env.DB.prepare(
      `INSERT INTO crypto_funding
       (funding_name, crypto_symbol, funding_type, total_amount, target_amount, price_per_unit,
        minimum_investment, maximum_investment, apy_rate, lock_period_days, description,
        risk_level, start_date, end_date, created_by, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', datetime('now'), datetime('now'))`
    ).bind(
      fundingData.funding_name,
      fundingData.crypto_symbol,
      fundingData.funding_type,
      fundingData.total_amount || fundingData.target_amount,
      fundingData.target_amount,
      fundingData.price_per_unit,
      fundingData.minimum_investment,
      fundingData.maximum_investment || null,
      fundingData.apy_rate,
      fundingData.lock_period_days,
      fundingData.description || null,
      fundingData.risk_level,
      fundingData.start_date || null,
      fundingData.end_date || null,
      user.id
    ).run();

    if (!result.success) {
      return c.json({ error: "Failed to create crypto funding" }, 500);
    }

    // Fetch the created funding
    const newFunding = await c.env.DB.prepare(
      "SELECT * FROM crypto_funding WHERE id = ?"
    ).bind(result.meta.last_row_id).first();

    return c.json(newFunding, 201);
  } catch (error) {
    console.error("Error creating crypto funding:", error);
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Invalid input data', details: error.errors }, 400);
    }
    return c.json({ error: "Failed to create crypto funding" }, 500);
  }
});

// Update crypto funding
app.put("/:id", adminSessionMiddleware, zValidator('param', z.object({ id: z.string().regex(/^\d+$/) })), zValidator('json', CryptoFundingUpdateSchema), async (c) => {
  try {
    const user = c.get("user") as { id: string; email: string } | undefined;
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    // Check if user is admin
    const isAdminEmail = user.email === 'admin@admin.co';
    const profile = await c.env.DB.prepare(
      "SELECT role FROM user_profiles WHERE user_id = ?"
    ).bind(user.id).first();
    if (!isAdminEmail && (!profile || profile.role !== 'admin')) {
      return c.json({ error: "Unauthorized" }, 403);
    }

    const { id } = c.req.valid('param');
    const idNum = parseInt(id);
    const fundingData = c.req.valid('json');

    // Check if funding exists
    const existing = await c.env.DB.prepare(
      "SELECT id FROM crypto_funding WHERE id = ?"
    ).bind(idNum).first();
    if (!existing) {
      return c.json({ error: "Crypto funding not found" }, 404);
    }

    const setClauses: string[] = ['updated_at = datetime("now")'];
    const values: unknown[] = [];

    if (fundingData.funding_name !== undefined) {
      setClauses.push('funding_name = ?');
      values.push(fundingData.funding_name);
    }
    if (fundingData.crypto_symbol !== undefined) {
      setClauses.push('crypto_symbol = ?');
      values.push(fundingData.crypto_symbol);
    }
    if (fundingData.funding_type !== undefined) {
      setClauses.push('funding_type = ?');
      values.push(fundingData.funding_type);
    }
    if (fundingData.total_amount !== undefined) {
      setClauses.push('total_amount = ?');
      values.push(fundingData.total_amount);
    }
    if (fundingData.target_amount !== undefined) {
      setClauses.push('target_amount = ?');
      values.push(fundingData.target_amount);
    }
    if (fundingData.price_per_unit !== undefined) {
      setClauses.push('price_per_unit = ?');
      values.push(fundingData.price_per_unit);
    }
    if (fundingData.minimum_investment !== undefined) {
      setClauses.push('minimum_investment = ?');
      values.push(fundingData.minimum_investment);
    }
    if (fundingData.maximum_investment !== undefined) {
      setClauses.push('maximum_investment = ?');
      values.push(fundingData.maximum_investment);
    }
    if (fundingData.apy_rate !== undefined) {
      setClauses.push('apy_rate = ?');
      values.push(fundingData.apy_rate);
    }
    if (fundingData.lock_period_days !== undefined) {
      setClauses.push('lock_period_days = ?');
      values.push(fundingData.lock_period_days);
    }
    if (fundingData.description !== undefined) {
      setClauses.push('description = ?');
      values.push(fundingData.description);
    }
    if (fundingData.risk_level !== undefined) {
      setClauses.push('risk_level = ?');
      values.push(fundingData.risk_level);
    }
    if (fundingData.start_date !== undefined) {
      setClauses.push('start_date = ?');
      values.push(fundingData.start_date || null);
    }
    if (fundingData.end_date !== undefined) {
      setClauses.push('end_date = ?');
      values.push(fundingData.end_date || null);
    }

    if (setClauses.length === 1) {
      // Only updating timestamp
      const result = await c.env.DB.prepare(
        `UPDATE crypto_funding SET ${setClauses.join(', ')} WHERE id = ?`
      ).bind(idNum).run();
      if (!result.success) {
        return c.json({ error: "Failed to update crypto funding" }, 500);
      }
    } else {
      const result = await c.env.DB.prepare(
        `UPDATE crypto_funding SET ${setClauses.join(', ')} WHERE id = ?`
      ).bind(...values, idNum).run();
      if (!result.success) {
        return c.json({ error: "Failed to update crypto funding" }, 500);
      }
    }

    // Fetch the updated funding
    const updatedFunding = await c.env.DB.prepare(
      "SELECT * FROM crypto_funding WHERE id = ?"
    ).bind(idNum).first();

    return c.json(updatedFunding);
  } catch (error) {
    console.error("Error updating crypto funding:", error);
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Invalid input data', details: error.errors }, 400);
    }
    return c.json({ error: "Failed to update crypto funding" }, 500);
  }
});

// Delete crypto funding
app.delete("/:id", adminSessionMiddleware, zValidator('param', z.object({ id: z.string().regex(/^\d+$/) })), async (c) => {
  try {
    const user = c.get("user");
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    // Check if user is admin
    const isAdminEmail = user.email === 'admin@admin.co';
    const profile = await c.env.DB.prepare(
      "SELECT role FROM user_profiles WHERE user_id = ?"
    ).bind(user.id).first();
    if (!isAdminEmail && (!profile || profile.role !== 'admin')) {
      return c.json({ error: "Unauthorized" }, 403);
    }

    const { id } = c.req.valid('param');
    const idNum = parseInt(id);

    // Check if funding exists
    const existing = await c.env.DB.prepare(
      "SELECT id FROM crypto_funding WHERE id = ?"
    ).bind(idNum).first();
    if (!existing) {
      return c.json({ error: "Crypto funding not found" }, 404);
    }

    const result = await c.env.DB.prepare(
      "DELETE FROM crypto_funding WHERE id = ?"
    ).bind(idNum).run();

    if (!result.success) {
      return c.json({ error: "Failed to delete crypto funding" }, 500);
    }

    return c.json({ message: "Crypto funding deleted successfully" });
  } catch (error) {
    console.error("Error deleting crypto funding:", error);
    return c.json({ error: "Failed to delete crypto funding" }, 500);
  }
});

export default app;
