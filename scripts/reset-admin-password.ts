import Database from 'better-sqlite3';
import crypto from 'crypto';
import path from 'path';

// Hash password function (same as in worker)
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

async function resetAdminPassword() {
    const dbPath = path.join(process.cwd(), '.wrangler/state/v3/d1/miniflare-D1DatabaseObject/0d235da5-5c32-4355-8acd-c0781f6ce4bd.sqlite');
    const db = new Database(dbPath);

    const email = 'admin@stability.com';
    const password = 'admin@2024!';

    // Generate new salt and hash
    const salt = randomToken().slice(0, 32);
    const passwordHash = await hashPassword(password, salt);

    // Update the admin account
    const result = db.prepare(`
    UPDATE user_accounts 
    SET password_hash = ?, password_salt = ? 
    WHERE email = ? AND role = 'admin'
  `).run(passwordHash, salt, email);

    console.log(`✅ Admin password reset successfully for ${email}`);
    console.log(`   Rows affected: ${result.changes}`);
    console.log(`   New password: ${password}`);

    db.close();
}

resetAdminPassword().catch(console.error);
