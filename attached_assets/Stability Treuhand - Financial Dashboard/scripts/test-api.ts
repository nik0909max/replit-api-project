// Minimal end-to-end API test harness using the worker's fetch handler and a mocked D1 DB
import Worker from '../src/worker/index.ts';

type UserAccount = { id: string; email: string; password_hash: string; password_salt: string; role: string; created_at: string };

type Session = { token: string; user_id: string; expires_at: number; created_at: string };

type Lead = {
  id: number;
  title?: string | null;
  full_name?: string | null;
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  address?: string | null;
  investment?: number | null;
  referral_url?: string | null;
  status?: string | null;
  created_at?: string;
  updated_at?: string;
};

class MockStmt {
  constructor(private db: MockD1, private sql: string, private params: unknown[] = []) {}
  bind(...params: unknown[]) {
    this.params = params;
    return this;
  }
  async run() {
    return this.db._run(this.sql, this.params);
  }
  async first<T = unknown>() {
    const all = await this.all<T>();
    return (all as any).results?.[0] ?? null;
  }
  async all<T = unknown>() {
    return this.db._all<T>(this.sql, this.params);
  }
}

class MockD1 {
  users: UserAccount[] = [];
  sessions: Session[] = [];
  leads: Lead[] = [];
  lastRowId = 0;

  prepare(sql: string) {
    return new MockStmt(this, sql);
  }

  // Simulate run() paths
  async _run(sql: string, params: unknown[]) {
    const lower = sql.toLowerCase();
    if (lower.includes('create table')) {
      return { success: true, meta: { changes: 0, last_row_id: this.lastRowId } };
    }

    if (lower.includes('insert into user_accounts')) {
      const [id, email, password_hash, password_salt] = params as [string, string, string, string];
      this.users.push({ id, email, password_hash, password_salt, role: sql.includes("'admin'") ? 'admin' : 'client', created_at: new Date().toISOString() });
      this.lastRowId += 1;
      return { success: true, meta: { changes: 1, last_row_id: this.lastRowId } };
    }

    if (lower.startsWith('insert into sessions')) {
      const [token, user_id, expires_at] = params as [string, string, number];
      this.sessions.push({ token, user_id, expires_at, created_at: new Date().toISOString() });
      this.lastRowId += 1;
      return { success: true, meta: { changes: 1, last_row_id: this.lastRowId } };
    }

    if (lower.startsWith('delete from sessions')) {
      const [token] = params as [string];
      this.sessions = this.sessions.filter((s) => s.token !== token);
      return { success: true, meta: { changes: 1, last_row_id: this.lastRowId } };
    }

    if (lower.includes('insert or ignore into user_profiles')) {
      return { success: true, meta: { changes: 1, last_row_id: this.lastRowId } };
    }
    if (lower.includes('insert or ignore into client_balances')) {
      return { success: true, meta: { changes: 1, last_row_id: this.lastRowId } };
    }

    if (lower.startsWith('insert into leads')) {
      const [title, fullName, email, phone, location, address, investment, status] = params as any[];
      const id = ++this.lastRowId;
      this.leads.push({ id, title, full_name: fullName, email, phone, location, address, investment, status, created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
      return { success: true, meta: { changes: 1, last_row_id: id } };
    }

    if (lower.startsWith('update leads')) {
      const [title, full_name, email, phone, location, address, investment, referral_url, status, id] = params as any[];
      const lead = this.leads.find((l) => l.id === Number(id));
      if (lead) {
        Object.assign(lead, { title, full_name, email, phone, location, address, investment, referral_url, status, updated_at: new Date().toISOString() });
        return { success: true, meta: { changes: 1, last_row_id: lead.id } };
      }
      return { success: true, meta: { changes: 0, last_row_id: 0 } };
    }

    return { success: true, meta: { changes: 0, last_row_id: this.lastRowId } };
  }

  // Simulate all()/first() select paths
  async _all<T>(sql: string, params: unknown[]) {
    const lower = sql.toLowerCase();
    if (lower.startsWith("select 1 from user_accounts where role = 'admin'")) {
      const exists = this.users.some((u) => u.role === 'admin');
      return { results: exists ? [{ 1: 1 }] : [] } as any;
    }

    if (lower.startsWith('select * from user_accounts where email =')) {
      const [email] = params as [string];
      const user = this.users.find((u) => u.email === email);
      return { results: user ? [user] : [] } as any;
    }

    if (lower.startsWith('select * from sessions where token =')) {
      const [token, now] = params as [string, number];
      const s = this.sessions.find((x) => x.token === token && x.expires_at > now);
      return { results: s ? [s] : [] } as any;
    }

    if (lower.startsWith('select id from user_profiles where user_id =')) {
      const [userId] = params as [string];
      return { results: [{ id: userId }] } as any;
    }

    if (lower.includes('from user_accounts where id =')) {
      const [id] = params as [string];
      const user = this.users.find((u) => u.id === id);
      if (!user) return { results: [] } as any;
      // Return only requested columns if projection is used
      if (lower.startsWith('select id, email, role')) {
        return { results: [{ id: user.id, email: user.email, role: user.role }] } as any;
      }
      return { results: [user] } as any;
    }

    if (lower.startsWith('select * from leads order by')) {
      return { results: [...this.leads].reverse() } as any;
    }

    return { results: [] } as any;
  }
}

async function call(method: string, path: string, init?: RequestInit & { cookie?: string; bodyJson?: unknown }) {
  const url = `http://localhost${path}`;
  const headers = new Headers(init?.headers || {});
  headers.set('host', 'localhost');
  headers.set('content-type', 'application/json');
  if (init?.cookie) headers.set('cookie', init.cookie);
  const body = init?.body ?? (init?.bodyJson ? JSON.stringify(init.bodyJson) : undefined);
  const req = new Request(url, { method, headers, body });
  const env = {
    DB: new MockD1(),
    MOCHA_USERS_SERVICE_API_URL: '',
    MOCHA_USERS_SERVICE_API_KEY: '',
    STABILITY_TREUHAND_API_URL: '',
    STABILITY_TREUHAND_API_KEY: '',
    SERPAPI_KEY: '',
  } as any;
  // Keep a single env DB for the whole run
  (call as any)._env = (call as any)._env || env;
  const res = await (Worker as any).fetch(req, (call as any)._env, { waitUntil() {} } as any);
  return res as Response;
}

async function main() {
  const env = { DB: new MockD1() } as any;
  (call as any)._env = { ...env, MOCHA_USERS_SERVICE_API_URL: '', MOCHA_USERS_SERVICE_API_KEY: '', STABILITY_TREUHAND_API_URL: '', STABILITY_TREUHAND_API_KEY: '', SERPAPI_KEY: '' };

  // 1) Health
  let res = await call('GET', '/api/health');
  console.log('GET /api/health', res.status);
  if (res.status !== 200) throw new Error('Health failed');

  // 2) Register
  res = await call('POST', '/api/auth/register', {
    bodyJson: {
      first_name: 'John',
      last_name: 'Doe',
      email: 'john@example.com',
      phone: '+1-555-0101',
      country: 'USA',
      date_of_birth: '1990-01-01',
      password: 'secret123',
    },
  });
  console.log('POST /api/auth/register', res.status);
  if (res.status !== 200) throw new Error('Register failed');
  // Debug users in mock DB
  const dbgEnv: any = (call as any)._env;
  console.log('Users in DB after register:', dbgEnv.DB.users);

  // 3) Login
  res = await call('POST', '/api/auth/login', {
    bodyJson: { email: 'john@example.com', password: 'secret123' },
  });
  console.log('Using salt/hash:', dbgEnv.DB.users?.[0]?.password_salt, dbgEnv.DB.users?.[0]?.password_hash);
  const setCookieRaw = res.headers.get('set-cookie') || '';
  const sessionCookie = setCookieRaw.split(';')[0];
  const loginJson = await res.json().catch(() => ({}));
  console.log('POST /api/auth/login', res.status, !!sessionCookie, loginJson?.success);
  if (res.status !== 200) throw new Error('Login failed');

  // 4) Me
  res = await call('GET', '/api/auth/me', { cookie: sessionCookie });
  const me = await res.json();
  console.log('GET /api/auth/me', res.status, me?.email || me);
  if (res.status !== 200) throw new Error('Me failed');

  // 5) Create Lead (bypasses admin in dev mode)
  res = await call('POST', '/api/leads', {
    bodyJson: { title: 'Big Investor', fullName: 'Alice A', email: 'alice@example.com', phone: '+41 55 123 45 67', investment: 1000000 },
  });
  const leadCreate = await res.json();
  console.log('POST /api/leads', res.status, leadCreate?.success);
  if (res.status !== 200) throw new Error('Create lead failed');

  // 6) List Leads
  res = await call('GET', '/api/leads');
  const leads = await res.json();
  console.log('GET /api/leads', res.status, Array.isArray(leads) ? leads.length : leads);
  if (res.status !== 200) throw new Error('List leads failed');

  // 7) Download page
  res = await call('GET', '/download/application-backup.zip');
  const html = await res.text();
  console.log('GET /download/application-backup.zip', res.status, html.includes('Application Backup'));
  if (res.status !== 200) throw new Error('Download page failed');

  console.log('\nAll API tests passed.');
}

main().catch((err) => {
  console.error('API tests failed:', err);
  process.exit(1);
});
