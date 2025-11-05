// Comprehensive API test suite to validate all endpoints, error handling, and edge cases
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

    if (lower.includes('insert into sessions')) {
      const [token, user_id, expires_at] = params as [string, string, number];
      this.sessions.push({ token, user_id, expires_at, created_at: new Date().toISOString() });
      this.lastRowId += 1;
      return { success: true, meta: { changes: 1, last_row_id: this.lastRowId } };
    }

    if (lower.includes('delete from sessions')) {
      const [token] = params as [string];
      const before = this.sessions.length;
      this.sessions = this.sessions.filter((s) => s.token !== token);
      return { success: true, meta: { changes: before - this.sessions.length, last_row_id: this.lastRowId } };
    }

    if (lower.includes('insert or ignore into user_profiles')) {
      return { success: true, meta: { changes: 1, last_row_id: this.lastRowId } };
    }
    if (lower.includes('insert or ignore into client_balances')) {
      return { success: true, meta: { changes: 1, last_row_id: this.lastRowId } };
    }

    if (lower.includes('insert into leads')) {
      const [title, fullName, email, phone, location, address, investment, status] = params as any[];
      const id = ++this.lastRowId;
      this.leads.push({ id, title, full_name: fullName, email, phone, location, address, investment, status, created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
      return { success: true, meta: { changes: 1, last_row_id: id } };
    }

    if (lower.includes('update leads')) {
      if (lower.includes('set status =')) {
        // This is a PATCH status update
        const [status, id] = params as any[];
        const lead = this.leads.find((l) => l.id === Number(id));
        if (lead) {
          lead.status = status;
          lead.updated_at = new Date().toISOString();
          return { success: true, meta: { changes: 1, last_row_id: lead.id } };
        }
        return { success: true, meta: { changes: 0, last_row_id: 0 } };
      } else {
        // This is a PUT full update
        const [title, full_name, email, phone, location, address, investment, referral_url, status, id] = params as any[];
        const lead = this.leads.find((l) => l.id === Number(id));
        if (lead) {
          Object.assign(lead, { title, full_name, email, phone, location, address, investment, referral_url, status, updated_at: new Date().toISOString() });
          return { success: true, meta: { changes: 1, last_row_id: lead.id } };
        }
        return { success: true, meta: { changes: 0, last_row_id: 0 } };
      }
    }

    return { success: true, meta: { changes: 0, last_row_id: this.lastRowId } };
  }

  async _all<T>(sql: string, params: unknown[]) {
    const lower = sql.toLowerCase();
    if (lower.includes("select 1 from user_accounts where role = 'admin'")) {
      const exists = this.users.some((u) => u.role === 'admin');
      return { results: exists ? [{ 1: 1 }] : [] } as any;
    }

    if (lower.includes('select * from user_accounts where email =')) {
      const [email] = params as [string];
      const user = this.users.find((u) => u.email === email);
      return { results: user ? [user] : [] } as any;
    }

    if (lower.includes('select * from sessions where token =')) {
      const [token, now] = params as [string, number];
      const s = this.sessions.find((x) => x.token === token && x.expires_at > now);
      return { results: s ? [s] : [] } as any;
    }

    if (lower.includes('select id from user_profiles where user_id =')) {
      const [userId] = params as [string];
      return { results: [{ id: userId }] } as any;
    }

    if (lower.includes('from user_accounts where id =')) {
      const [id] = params as [string];
      const user = this.users.find((u) => u.id === id);
      if (!user) return { results: [] } as any;
      if (lower.includes('select id, email, role')) {
        return { results: [{ id: user.id, email: user.email, role: user.role }] } as any;
      }
      return { results: [user] } as any;
    }

    if (lower.includes('select * from leads order by')) {
      return { results: [...this.leads].reverse() } as any;
    }

    return { results: [] } as any;
  }
}

interface TestCase {
  name: string;
  method: string;
  path: string;
  init?: RequestInit & { cookie?: string; bodyJson?: unknown };
  expectStatus: number;
  expectJson?: (json: any) => boolean;
  expectHeaders?: (headers: Headers) => boolean;
  setup?: () => Promise<void>;
  verify?: (response: Response) => Promise<boolean>;
}

let mockDB: MockD1;
let userCookie = '';
let leadId = 0;

async function call(method: string, path: string, init?: RequestInit & { cookie?: string; bodyJson?: unknown }) {
  const url = `http://localhost${path}`;
  const headers = new Headers(init?.headers || {});
  headers.set('host', 'localhost');
  headers.set('content-type', 'application/json');
  if (init?.cookie) headers.set('cookie', init.cookie);
  const body = init?.body ?? (init?.bodyJson ? JSON.stringify(init.bodyJson) : undefined);
  const req = new Request(url, { method, headers, body });
  const env = {
    DB: mockDB,
    MOCHA_USERS_SERVICE_API_URL: '',
    MOCHA_USERS_SERVICE_API_KEY: '',
    STABILITY_TREUHAND_API_URL: '',
    STABILITY_TREUHAND_API_KEY: '',
    SERPAPI_KEY: '',
  } as any;
  const res = await (Worker as any).fetch(req, env, { waitUntil() {} } as any);
  return res as Response;
}

const tests: TestCase[] = [
  // Health
  {
    name: 'Health Check',
    method: 'GET',
    path: '/api/health',
    expectStatus: 200,
    expectJson: (json) => json.status === 'healthy',
  },

  // Authentication - Register
  {
    name: 'Register - Valid Data',
    method: 'POST',
    path: '/api/auth/register',
    bodyJson: {
      first_name: 'John',
      last_name: 'Doe',
      email: 'john@example.com',
      phone: '+1-555-0101',
      country: 'USA',
      date_of_birth: '1990-01-01',
      password: 'secret123',
    },
    expectStatus: 200,
    expectJson: (json) => json.success === true,
  },
  {
    name: 'Register - Missing Fields',
    method: 'POST',
    path: '/api/auth/register',
    bodyJson: { email: 'incomplete@example.com' },
    expectStatus: 400,
    expectJson: (json) => json.error.includes('Required fields'),
  },

  // Authentication - Login
  {
    name: 'Login - Valid Credentials',
    method: 'POST',
    path: '/api/auth/login',
    bodyJson: { email: 'john@example.com', password: 'secret123' },
    expectStatus: 200,
    expectJson: (json) => json.success === true,
    expectHeaders: (headers) => !!headers.get('set-cookie'),
    verify: async (response) => {
      const setCookieRaw = response.headers.get('set-cookie') || '';
      userCookie = setCookieRaw.split(';')[0];
      return !!userCookie;
    },
  },
  {
    name: 'Login - Invalid Email',
    method: 'POST',
    path: '/api/auth/login',
    bodyJson: { email: 'nonexistent@example.com', password: 'secret123' },
    expectStatus: 401,
    expectJson: (json) => json.error === 'Invalid credentials',
  },
  {
    name: 'Login - Invalid Password',
    method: 'POST',
    path: '/api/auth/login',
    bodyJson: { email: 'john@example.com', password: 'wrongpassword' },
    expectStatus: 401,
    expectJson: (json) => json.error === 'Invalid credentials',
  },
  {
    name: 'Login - Missing Fields',
    method: 'POST',
    path: '/api/auth/login',
    bodyJson: { email: 'john@example.com' },
    expectStatus: 400,
    expectJson: (json) => json.error.includes('Email and password are required'),
  },

  // Authentication - Me
  {
    name: 'Get User Info - Authenticated',
    method: 'GET',
    path: '/api/auth/me',
    init: { cookie: () => userCookie },
    expectStatus: 200,
    expectJson: (json) => json.email === 'john@example.com',
  },
  {
    name: 'Get User Info - Unauthenticated',
    method: 'GET',
    path: '/api/auth/me',
    expectStatus: 401,
    expectJson: (json) => json.error === 'Authentication required',
  },

  // Leads Management
  {
    name: 'Create Lead - Valid Data',
    method: 'POST',
    path: '/api/leads',
    bodyJson: { title: 'Big Investor', fullName: 'Alice A', email: 'alice@example.com', phone: '+41 55 123 45 67', investment: 1000000 },
    expectStatus: 200,
    verify: async (response) => {
      const json = await response.json();
      leadId = json.data.id;
      return json.success === true && leadId > 0;
    },
  },
  {
    name: 'Create Lead - Missing Required Fields',
    method: 'POST',
    path: '/api/leads',
    bodyJson: { title: 'Incomplete Lead' },
    expectStatus: 400,
    expectJson: (json) => json.error.includes('Required fields: fullName, email, phone'),
  },
  {
    name: 'List Leads',
    method: 'GET',
    path: '/api/leads',
    expectStatus: 200,
    expectJson: (json) => Array.isArray(json) && json.length >= 1,
  },
  {
    name: 'Update Lead - Valid Data',
    method: 'PUT',
    path: () => `/api/leads/${leadId}` as unknown as string,
    bodyJson: { title: 'Updated Lead', full_name: 'Alice Anderson', email: 'alice.anderson@example.com', phone: '+41 55 123 45 67', investment: 1500000 },
    expectStatus: 200,
    expectJson: (json) => json.success === true,
  },
  {
    name: 'Update Lead - Missing Required Fields',
    method: 'PUT',
    path: () => `/api/leads/${leadId}` as unknown as string,
    bodyJson: { title: 'Incomplete Update' },
    expectStatus: 400,
    expectJson: (json) => json.error.includes('Required fields: full_name, email, phone'),
  },
  {
    name: 'Update Lead Status - Valid',
    method: 'PATCH',
    path: () => `/api/leads/${leadId}` as unknown as string,
    bodyJson: { status: 'qualified' },
    expectStatus: 200,
    expectJson: (json) => json.success === true && json.data.status === 'qualified',
  },
  {
    name: 'Update Lead Status - Missing Status',
    method: 'PATCH',
    path: () => `/api/leads/${leadId}` as unknown as string,
    bodyJson: {},
    expectStatus: 400,
    expectJson: (json) => json.error === 'Status is required',
  },
  {
    name: 'Update Nonexistent Lead',
    method: 'PUT',
    path: () => `/api/leads/${leadId + 999999}` as unknown as string,
    bodyJson: { title: 'Ghost Lead', full_name: 'Ghost User', email: 'ghost@example.com', phone: '+1-555-0000' },
    expectStatus: 404,
    expectJson: (json) => json.error === 'Lead not found',
  },

  // Download
  {
    name: 'Application Backup Download Page',
    method: 'GET',
    path: '/download/application-backup.zip',
    expectStatus: 200,
    verify: async (response) => {
      const html = await response.text();
      return html.includes('Application Backup Download');
    },
  },

  // Logout
  {
    name: 'Logout - Authenticated',
    method: 'GET',
    path: '/api/auth/logout',
    init: { cookie: () => userCookie },
    expectStatus: 200,
    expectJson: (json) => json.success === true,
    verify: async (response) => {
      userCookie = '';
      return true;
    },
  },

  // Error Cases
  {
    name: '404 Not Found',
    method: 'GET',
    path: '/api/nonexistent',
    expectStatus: 404,
    expectJson: (json) => json.error === 'Not found' && json.path.includes('/api/nonexistent'),
  },

  // POST to nonexistent endpoint
  {
    name: 'POST 404 Not Found',
    method: 'POST',
    path: '/api/invalid-endpoint',
    bodyJson: { test: 'data' },
    expectStatus: 404,
    expectJson: (json) => json.error === 'Not found',
  },

  // Re-authenticate for additional tests
  {
    name: 'Re-Login for Further Tests',
    method: 'POST',
    path: '/api/auth/login',
    bodyJson: { email: 'john@example.com', password: 'secret123' },
    expectStatus: 200,
    verify: async (response) => {
      const setCookieRaw = response.headers.get('set-cookie') || '';
      userCookie = setCookieRaw.split(';')[0];
      return !!userCookie;
    },
  },

  // Test unauthenticated access to leads after logout
  {
    name: 'List Leads - After Logout (Should Still Work in Dev)',
    method: 'GET',
    path: '/api/leads',
    expectStatus: 200,
    expectJson: (json) => Array.isArray(json),
  },
];

async function runTests() {
  mockDB = new MockD1();
  let passed = 0;
  let failed = 0;

  console.log('🚀 Starting Comprehensive API Tests...\n');

  for (const test of tests) {
    try {
      if (test.setup) {
        await test.setup();
      }

      let cookie = test.init?.cookie;
      if (typeof cookie === 'function') {
        cookie = cookie();
      }

      const path = typeof (test as any).path === 'function' ? (test as any).path() : test.path;
      const response = await call(test.method, path, {
        ...test.init,
        cookie,
        bodyJson: (test as any).bodyJson,
      });

      // Check status
      if (response.status !== test.expectStatus) {
        console.log(`❌ ${test.name}: Expected status ${test.expectStatus}, got ${response.status}`);
        failed++;
        continue;
      }

      // Check JSON if expected
      if (test.expectJson) {
        const json = await response.json().catch(() => null);
        if (!json || !test.expectJson(json)) {
          console.log(`❌ ${test.name}: JSON validation failed`, json);
          failed++;
          continue;
        }
      }

      // Check headers if expected
      if (test.expectHeaders) {
        if (!test.expectHeaders(response.headers)) {
          console.log(`❌ ${test.name}: Headers validation failed`);
          failed++;
          continue;
        }
      }

      // Custom verification
      if (test.verify) {
        const verifyResult = await test.verify(response);
        if (!verifyResult) {
          console.log(`❌ ${test.name}: Custom verification failed`);
          failed++;
          continue;
        }
      }

      console.log(`✅ ${test.name}`);
      passed++;
    } catch (error) {
      console.log(`💥 ${test.name}: Error - ${error instanceof Error ? error.message : String(error)}`);
      failed++;
    }
  }

  console.log(`\n📊 Test Results: ${passed} passed, ${failed} failed`);
  
  if (failed === 0) {
    console.log('🎉 All tests passed! API is fully functional.');
  } else {
    console.log('⚠️  Some tests failed. Please review the API implementation.');
  }

  return failed === 0;
}

runTests().then((success) => {
  process.exit(success ? 0 : 1);
}).catch((err) => {
  console.error('Test runner failed:', err);
  process.exit(1);
});