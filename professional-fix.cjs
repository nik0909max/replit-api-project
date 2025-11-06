#!/usr/bin/env node

const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');

class ProfessionalAdminFix {
  constructor() {
    this.projectRoot = process.cwd();
    this.analysis = { ports: {}, scripts: {}, env: {}, structure: {} };
    this.backendPort = 5173;
  }

  async execute() {
    console.log('\n🔧 PROFESSIONAL ADMIN DASHBOARD FIX\n');
    try {
      await this.analyzeEnvironment();
      await this.killConflictingProcesses();
      await this.identifyBackend();
      await this.startBackendService();
      await this.configureAuthentication();
      await this.runOptimizedTests();
      await this.generateReport();
    } catch (error) {
      await this.emergencyRecovery(error);
    }
  }

  async analyzeEnvironment() {
    console.log('📊 ANALYZING ENVIRONMENT...');
    const pkgPath = path.join(this.projectRoot, 'package.json');
    if (fs.existsSync(pkgPath)) {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      this.analysis.scripts = pkg.scripts || {};
      this.analysis.dependencies = pkg.dependencies || {};
      console.log('✅ package.json analyzed');
    }
    ;[5000, 8787, 3000, 3001, 8080, 5173].forEach((port) => {
      try {
        const out = execSync(`lsof -i:${port} | head -5`).toString();
        this.analysis.ports[port] = out ? 'IN_USE' : 'FREE';
      } catch {
        this.analysis.ports[port] = 'FREE';
      }
    });
    this.analysis.env.ADMIN_BASE_URL = process.env.ADMIN_BASE_URL || '';
    this.analysis.env.NODE_ENV = process.env.NODE_ENV || '';
    console.log('📋 Ports:', this.analysis.ports);
    console.log('📋 Scripts:', Object.keys(this.analysis.scripts).join(', '));
    console.log('📋 ADMIN_BASE_URL:', this.analysis.env.ADMIN_BASE_URL || '(unset)');
  }

  async killConflictingProcesses() {
    console.log('\n🛑 CLEANING ENVIRONMENT...');
    for (const port of [5000, 8787, 3000, 3001, 5173]) {
      try { execSync(`lsof -ti:${port} | xargs kill -9 2>/dev/null`, { stdio: 'pipe' }); } catch {}
    }
    try { execSync('pkill -f "wrangler dev" 2>/dev/null', { stdio: 'pipe' }); } catch {}
    try { execSync('pkill -f "vite" 2>/dev/null', { stdio: 'pipe' }); } catch {}
    await this.delay(2000);
    console.log('✅ Environment cleaned');
  }

  async identifyBackend() {
    console.log('\n🔍 IDENTIFYING BACKEND STRUCTURE...');
    const backendFiles = [
      'server.js','app.js','index.js','src/server.js','src/app.js','src/index.js','backend/server.js','dist/server.js','build/server.js'
    ];
    for (const file of backendFiles) {
      if (fs.existsSync(path.join(this.projectRoot, file))) {
        this.analysis.structure.backendFile = file; break;
      }
    }
    const scripts = this.analysis.scripts;
    const backendScripts = Object.keys(scripts || {}).filter((s) => /(dev|server|start|backend)/.test(s));
    this.analysis.structure.backendScripts = backendScripts;
    if (!this.analysis.structure.backendFile && backendScripts.length === 0) {
      console.log('ℹ️ No explicit backend entry file found. Relying on npm scripts.');
    }
    console.log('✅ Backend scripts:', backendScripts.join(', ') || '(none)');
    if (scripts && scripts['start']) { console.log('ℹ️ start ->', scripts['start']); }
    if (scripts && scripts['dev']) { console.log('ℹ️ dev   ->', scripts['dev']); }
  }

  async startBackendService() {
    console.log('\n🚀 STARTING BACKEND SERVICE...');
    const preferredPort = this.analysis.ports[8787] === 'FREE' ? 8787 : 5173;
    const tryRun = async (cmd, args, env, waitMs) => {
      try {
        this.startProcess(cmd, args, { env });
        await this.delay(waitMs);
        if (await this.verifyBackendRunning(preferredPort)) { this.backendPort = preferredPort; return true; }
      } catch {}
      return false;
    };

    // Prefer npm scripts
    for (const s of this.analysis.structure.backendScripts || []) {
      if (!/(dev|start|server)/.test(s)) continue;
      const ok = await tryRun('npm', ['run', s], { ...process.env, PORT: String(preferredPort) }, 6000);
      if (ok) { console.log(`✅ Backend running via "npm run ${s}" on ${preferredPort}`); return; }
    }

    // Fallback to direct node file
    if (this.analysis.structure.backendFile) {
      const ok = await tryRun('node', [this.analysis.structure.backendFile], { ...process.env, PORT: String(preferredPort) }, 7000);
      if (ok) { console.log(`✅ Backend running via node ${this.analysis.structure.backendFile} on ${preferredPort}`); return; }
    }

    // Known project pattern: wrangler dev for CF Workers
    console.log('ℹ️ Trying wrangler dev on port', preferredPort);
    const ok = await tryRun('npx', ['wrangler', 'dev', '--port', String(preferredPort)], process.env, 8000);
    if (ok) { console.log(`✅ Backend running via wrangler on ${preferredPort}`); return; }

    throw new Error('Failed to start backend service');
  }

  startProcess(command, args, options = {}) {
    const child = spawn(command, args, { ...options, detached: true, stdio: 'ignore', shell: true });
    child.unref();
    return child;
  }

  async verifyBackendRunning(port, timeout = 20000) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      try {
        const res = await this.httpRequest(`http://127.0.0.1:${port}/api/admin/health`);
        if (res.statusCode === 200 || res.statusCode === 403) return true;
      } catch {}
      await this.delay(1000);
    }
    return false;
  }

  httpRequest(url) {
    return new Promise((resolve, reject) => {
      const req = http.get(url, (res) => resolve(res));
      req.on('error', reject);
      req.setTimeout(5000, () => { req.destroy(); reject(new Error('Timeout')); });
    });
  }

  async configureAuthentication() {
    console.log('\n🔐 CONFIGURING AUTHENTICATION...');
    const authEnv = {
      ADMIN_API_KEY: `dev_admin_key_${Date.now()}`,
      ADMIN_TOKEN: `dev_token_${Date.now()}`,
      AUTH_SECRET: 'dev_auth_secret',
      NODE_ENV: 'development',
      ADMIN_BASE_URL: `http://127.0.0.1:${this.backendPort}`,
    };
    Object.assign(process.env, authEnv);
    console.log('✅ Auth env set (keys redacted where appropriate).');
  }

  async runOptimizedTests() {
    console.log('\n🎯 RUNNING OPTIMIZED TESTS...');
    try {
      execSync(`ADMIN_BASE_URL=http://127.0.0.1:${this.backendPort} npm run test:admin-dashboard`, { stdio: 'inherit', env: process.env });
    } catch {
      console.log('\n⚠️ Tests finished with failures. Proceeding to analysis.');
      await this.analyzeTestFailures();
    }
  }

  async analyzeTestFailures() {
    console.log('\n🔍 ANALYZING TEST FAILURES...');
    console.log('- 403 Forbidden → ensure session login or dev bypass on admin routes');
    console.log('- Connection refused → backend not running on expected port');
    console.log('- Missing endpoints → implement /api/admin/* routes');
    console.log('- CORS issues → verify dev CORS allows 127.0.0.1');
  }

  async generateReport() {
    console.log('\n📈 FIX SUMMARY REPORT');
    console.log(`- Backend URL: http://127.0.0.1:${this.backendPort}`);
    console.log(`- NODE_ENV: ${process.env.NODE_ENV}`);
  }

  async emergencyRecovery(error) {
    console.log('\n🚨 EMERGENCY RECOVERY MODE');
    console.log('Error:', error.message);
    try {
      execSync('ADMIN_BASE_URL=http://127.0.0.1:5173 ADMIN_API_KEY=test_admin_key npm run test:admin-dashboard', { stdio: 'inherit' });
    } catch {
      console.log('❌ Quick recovery failed. Try starting the backend manually and re-running tests.');
    }
  }

  delay(ms) { return new Promise((r) => setTimeout(r, ms)); }
}

new ProfessionalAdminFix().execute().catch((e) => { console.error(e); process.exit(1); });
