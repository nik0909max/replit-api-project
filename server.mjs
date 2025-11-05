import express from 'express';
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 5000;

// Health check endpoint - MUST be first for deployment
app.get('/', (req, res) => {
  res.status(200).json({ 
    status: 'healthy', 
    service: 'Stability Power Banking',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Additional health check
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'healthy',
    timestamp: new Date().toISOString() 
  });
});

// API health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    status: 'healthy',
    api: 'operational',
    timestamp: new Date().toISOString() 
  });
});

// Serve built frontend if it exists
const distPath = path.join(__dirname, 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  
  // SPA fallback - serve index.html for all non-API routes
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    const indexPath = path.join(distPath, 'index.html');
    if (fs.existsSync(indexPath)) {
      res.sendFile(indexPath);
    } else {
      res.status(404).json({ error: 'Frontend not built' });
    }
  });
}

// Start the Express server
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Health check server running on http://0.0.0.0:${PORT}`);
  console.log(`✅ Root health endpoint: http://0.0.0.0:${PORT}/`);
  
  // Start the Cloudflare Worker in local mode
  console.log('🚀 Starting Cloudflare Worker on port 8787...');
  const workerProcess = spawn('npx', ['wrangler', 'dev', '--port', '8787', '--local'], {
    stdio: 'inherit',
    shell: true
  });
  
  workerProcess.on('error', (error) => {
    console.error('❌ Failed to start worker:', error);
  });
  
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down...');
    workerProcess.kill();
    server.close();
    process.exit(0);
  });
});