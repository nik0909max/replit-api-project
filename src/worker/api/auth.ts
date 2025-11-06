import { Hono } from 'hono';
import type { Context } from 'hono';
import { getCookie, setCookie } from 'hono/cookie';
import * as speakeasy from 'speakeasy';

type Bindings = {
  DB: D1Database;
};

const authRouter = new Hono<{ Bindings: Bindings }>();

// Helper functions
function toHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function sha256(input: string): Promise<string> {
  const enc = new TextEncoder();
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(input));
  return toHex(buf);
}

async function hashPassword(password: string, salt: string): Promise<string> {
  return sha256(password + ':' + salt);
}

function randomToken(): string {
  const arr = new Uint8Array(32);
  crypto.getRandomValues(arr);
  return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
}

function generateBackupCodes(): string[] {
  const codes: string[] = [];
  for (let i = 0; i < 10; i++) {
    const arr = new Uint8Array(4);
    crypto.getRandomValues(arr);
    const code = Array.from(arr)
      .map(b => b.toString(10).padStart(3, '0'))
      .join('-');
    codes.push(code);
  }
  return codes;
}

// Ensure auth tables exist with 2FA columns
async function ensureAuthTables(db: D1Database) {
  // Try to create tables if they don't exist
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token TEXT UNIQUE NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      used INTEGER NOT NULL DEFAULT 0
    );
  `).run().catch(() => {});
  
  // Try to add 2FA columns to existing user_accounts table
  const alterQueries = [
    `ALTER TABLE user_accounts ADD COLUMN two_factor_secret TEXT`,
    `ALTER TABLE user_accounts ADD COLUMN two_factor_enabled INTEGER DEFAULT 0`,
    `ALTER TABLE user_accounts ADD COLUMN two_factor_backup_codes TEXT`
  ];
  
  for (const query of alterQueries) {
    await db.prepare(query).run().catch(() => {}); // Ignore errors if columns already exist
  }
}

// Password Reset Endpoints

// POST /api/auth/forgot-password
authRouter.post('/forgot-password', async (c: Context) => {
  try {
    await ensureAuthTables(c.env.DB);
    
    const { email } = await c.req.json();
    
    if (!email) {
      return c.json({ error: 'Email is required' }, 400);
    }
    
    // Find user by email
    const user = await c.env.DB.prepare(
      'SELECT id, email FROM user_accounts WHERE email = ?'
    ).bind(email).first();
    
    if (!user) {
      // Don't reveal whether email exists
      return c.json({ 
        success: true, 
        message: 'If an account exists with this email, a password reset link has been sent.' 
      });
    }
    
    // Generate reset token
    const token = randomToken();
    const tokenId = `reset_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    const expiresAt = Date.now() + (60 * 60 * 1000); // 1 hour from now
    
    // Store token in database
    await c.env.DB.prepare(
      'INSERT INTO password_reset_tokens (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)'
    ).bind(tokenId, user.id, token, expiresAt).run();
    
    // In development, return the reset link directly
    // In production, this would be sent via email
    const host = c.req.header('host') || 'localhost:5173';
    const protocol = host.includes('localhost') ? 'http' : 'https';
    const resetLink = `${protocol}://${host}/reset-password/${token}`;
    
    return c.json({ 
      success: true,
      message: 'Password reset link generated',
      // Only include link in development
      ...(host.includes('localhost') && { resetLink })
    });
  } catch (error) {
    console.error('Password reset error:', error);
    return c.json({ error: 'Failed to process password reset request' }, 500);
  }
});

// GET /api/auth/verify-reset-token/:token
authRouter.get('/verify-reset-token/:token', async (c: Context) => {
  try {
    await ensureAuthTables(c.env.DB);
    
    const token = c.req.param('token');
    
    const resetToken = await c.env.DB.prepare(
      'SELECT * FROM password_reset_tokens WHERE token = ? AND expires_at > ? AND used = 0'
    ).bind(token, Date.now()).first();
    
    if (!resetToken) {
      return c.json({ valid: false, error: 'Invalid or expired token' }, 400);
    }
    
    return c.json({ valid: true });
  } catch (error) {
    console.error('Token verification error:', error);
    return c.json({ valid: false, error: 'Failed to verify token' }, 500);
  }
});

// POST /api/auth/reset-password
authRouter.post('/reset-password', async (c: Context) => {
  try {
    await ensureAuthTables(c.env.DB);
    
    const { token, password } = await c.req.json();
    
    if (!token || !password) {
      return c.json({ error: 'Token and password are required' }, 400);
    }
    
    if (password.length < 8) {
      return c.json({ error: 'Password must be at least 8 characters' }, 400);
    }
    
    // Verify token
    const resetToken = await c.env.DB.prepare(
      'SELECT * FROM password_reset_tokens WHERE token = ? AND expires_at > ? AND used = 0'
    ).bind(token, Date.now()).first();
    
    if (!resetToken) {
      return c.json({ error: 'Invalid or expired token' }, 400);
    }
    
    // Generate new password hash
    const salt = randomToken().slice(0, 32);
    const passwordHash = await hashPassword(password, salt);
    
    // Update user password
    await c.env.DB.prepare(
      'UPDATE user_accounts SET password_hash = ?, password_salt = ? WHERE id = ?'
    ).bind(passwordHash, salt, resetToken.user_id).run();
    
    // Mark token as used
    await c.env.DB.prepare(
      'UPDATE password_reset_tokens SET used = 1 WHERE id = ?'
    ).bind(resetToken.id).run();
    
    return c.json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    console.error('Password reset error:', error);
    return c.json({ error: 'Failed to reset password' }, 500);
  }
});

// 2FA Endpoints

// POST /api/auth/2fa/setup
authRouter.post('/2fa/setup', async (c: Context) => {
  try {
    await ensureAuthTables(c.env.DB);
    
    // Get user from session
    const sessionToken = getCookie(c, 'session_token');
    if (!sessionToken) {
      return c.json({ error: 'Authentication required' }, 401);
    }
    
    const session = await c.env.DB.prepare(
      'SELECT user_id FROM sessions WHERE token = ? AND expires_at > ?'
    ).bind(sessionToken, Date.now()).first();
    
    if (!session) {
      return c.json({ error: 'Invalid session' }, 401);
    }
    
    const user = await c.env.DB.prepare(
      'SELECT * FROM user_accounts WHERE id = ?'
    ).bind(session.user_id).first();
    
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    // Check if 2FA is already enabled
    if (user.two_factor_enabled) {
      return c.json({ error: '2FA is already enabled' }, 400);
    }
    
    // Generate secret
    const secret = speakeasy.generateSecret({
      name: `Stability Treuhand (${user.email})`,
      issuer: 'Stability Treuhand'
    });
    
    // Generate backup codes
    const backupCodes = generateBackupCodes();
    
    // Store secret temporarily (will be confirmed on verify)
    await c.env.DB.prepare(
      'UPDATE user_accounts SET two_factor_secret = ? WHERE id = ?'
    ).bind(secret.base32, user.id).run();
    
    // Generate QR code using a simple SVG approach for Cloudflare Workers
    const qr = await import('qr.js');
    const qrCode = qr.default(secret.otpauth_url || '');
    
    // Convert the QR code to SVG data URL
    const cells = qrCode.modules;
    const cellSize = 4;
    const margin = 4;
    const size = cells.length * cellSize + margin * 2;
    
    let svgPath = '';
    for (let row = 0; row < cells.length; row++) {
      for (let col = 0; col < cells[row].length; col++) {
        if (cells[row][col]) {
          const x = col * cellSize + margin;
          const y = row * cellSize + margin;
          svgPath += `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" fill="black"/>`;
        }
      }
    }
    
    const svg = `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" fill="white"/>
      ${svgPath}
    </svg>`;
    
    const qrCodeDataURL = `data:image/svg+xml;base64,${btoa(svg)}`;
    
    return c.json({
      success: true,
      secret: secret.base32,
      qrCode: qrCodeDataURL,
      backupCodes,
      manualEntryKey: secret.base32
    });
  } catch (error) {
    console.error('2FA setup error:', error);
    return c.json({ error: 'Failed to setup 2FA' }, 500);
  }
});

// POST /api/auth/2fa/verify-setup
authRouter.post('/2fa/verify-setup', async (c: Context) => {
  try {
    await ensureAuthTables(c.env.DB);
    
    const { code } = await c.req.json();
    
    if (!code) {
      return c.json({ error: 'Verification code is required' }, 400);
    }
    
    // Get user from session
    const sessionToken = getCookie(c, 'session_token');
    if (!sessionToken) {
      return c.json({ error: 'Authentication required' }, 401);
    }
    
    const session = await c.env.DB.prepare(
      'SELECT user_id FROM sessions WHERE token = ? AND expires_at > ?'
    ).bind(sessionToken, Date.now()).first();
    
    if (!session) {
      return c.json({ error: 'Invalid session' }, 401);
    }
    
    const user = await c.env.DB.prepare(
      'SELECT * FROM user_accounts WHERE id = ?'
    ).bind(session.user_id).first();
    
    if (!user || !user.two_factor_secret) {
      return c.json({ error: '2FA setup not initiated' }, 400);
    }
    
    // Verify the code
    const verified = speakeasy.totp.verify({
      secret: user.two_factor_secret,
      encoding: 'base32',
      token: code,
      window: 2
    });
    
    if (!verified) {
      return c.json({ error: 'Invalid verification code' }, 400);
    }
    
    // Generate and store backup codes
    const backupCodes = generateBackupCodes();
    
    // Enable 2FA
    await c.env.DB.prepare(
      'UPDATE user_accounts SET two_factor_enabled = 1, two_factor_backup_codes = ? WHERE id = ?'
    ).bind(JSON.stringify(backupCodes), user.id).run();
    
    return c.json({
      success: true,
      message: '2FA has been enabled successfully',
      backupCodes
    });
  } catch (error) {
    console.error('2FA verification error:', error);
    return c.json({ error: 'Failed to verify 2FA setup' }, 500);
  }
});

// POST /api/auth/2fa/disable
authRouter.post('/2fa/disable', async (c: Context) => {
  try {
    await ensureAuthTables(c.env.DB);
    
    const { password } = await c.req.json();
    
    if (!password) {
      return c.json({ error: 'Password is required to disable 2FA' }, 400);
    }
    
    // Get user from session
    const sessionToken = getCookie(c, 'session_token');
    if (!sessionToken) {
      return c.json({ error: 'Authentication required' }, 401);
    }
    
    const session = await c.env.DB.prepare(
      'SELECT user_id FROM sessions WHERE token = ? AND expires_at > ?'
    ).bind(sessionToken, Date.now()).first();
    
    if (!session) {
      return c.json({ error: 'Invalid session' }, 401);
    }
    
    const user = await c.env.DB.prepare(
      'SELECT * FROM user_accounts WHERE id = ?'
    ).bind(session.user_id).first();
    
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    // Verify password
    const passwordHash = await hashPassword(password, user.password_salt);
    if (passwordHash !== user.password_hash) {
      return c.json({ error: 'Invalid password' }, 401);
    }
    
    // Disable 2FA
    await c.env.DB.prepare(
      'UPDATE user_accounts SET two_factor_enabled = 0, two_factor_secret = NULL, two_factor_backup_codes = NULL WHERE id = ?'
    ).bind(user.id).run();
    
    return c.json({
      success: true,
      message: '2FA has been disabled'
    });
  } catch (error) {
    console.error('2FA disable error:', error);
    return c.json({ error: 'Failed to disable 2FA' }, 500);
  }
});

// POST /api/auth/2fa/verify (for login)
authRouter.post('/2fa/verify', async (c: Context) => {
  try {
    await ensureAuthTables(c.env.DB);
    
    const { userId, code } = await c.req.json();
    
    if (!userId || !code) {
      return c.json({ error: 'User ID and code are required' }, 400);
    }
    
    const user = await c.env.DB.prepare(
      'SELECT * FROM user_accounts WHERE id = ?'
    ).bind(userId).first();
    
    if (!user || !user.two_factor_enabled || !user.two_factor_secret) {
      return c.json({ error: '2FA not enabled for this user' }, 400);
    }
    
    // First, try to verify as TOTP code
    const totpVerified = speakeasy.totp.verify({
      secret: user.two_factor_secret,
      encoding: 'base32',
      token: code,
      window: 2
    });
    
    let backupCodeUsed = false;
    
    // If TOTP fails, check backup codes
    if (!totpVerified && user.two_factor_backup_codes) {
      const backupCodes = JSON.parse(user.two_factor_backup_codes);
      const codeIndex = backupCodes.indexOf(code);
      
      if (codeIndex !== -1) {
        // Remove used backup code
        backupCodes.splice(codeIndex, 1);
        await c.env.DB.prepare(
          'UPDATE user_accounts SET two_factor_backup_codes = ? WHERE id = ?'
        ).bind(JSON.stringify(backupCodes), user.id).run();
        backupCodeUsed = true;
      }
    }
    
    if (!totpVerified && !backupCodeUsed) {
      return c.json({ error: 'Invalid 2FA code' }, 400);
    }
    
    // Create session
    const sessionToken = randomToken();
    const expiresAt = Date.now() + 24 * 60 * 60 * 1000; // 24h
    
    await c.env.DB.prepare(
      'INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, datetime("now"))'
    ).bind(sessionToken, user.id, expiresAt).run();
    
    // Set session cookie
    const isProduction = !c.req.header('host')?.includes('localhost');
    setCookie(c, 'session_token', sessionToken, {
      httpOnly: true,
      path: '/',
      sameSite: isProduction ? 'none' : 'lax',
      secure: isProduction,
      maxAge: 60 * 24 * 60 * 60
    });
    
    return c.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      },
      ...(backupCodeUsed && { message: 'Backup code used. Please generate new backup codes.' })
    });
  } catch (error) {
    console.error('2FA verification error:', error);
    return c.json({ error: 'Failed to verify 2FA code' }, 500);
  }
});

export default authRouter;