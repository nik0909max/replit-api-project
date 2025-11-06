import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 5000;

const distPath = path.join(__dirname, 'dist', 'client');
const indexPath = path.join(distPath, 'index.html');

// Dedicated health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'healthy',
    service: 'Stability Power Banking',
    timestamp: new Date().toISOString() 
  });
});

// Serve static files from the dist/client directory
app.use(express.static(distPath));

// SPA fallback - serve index.html for all routes (including root)
// This ensures the root path returns 200 with the HTML app
app.use((req, res) => {
  if (fs.existsSync(indexPath)) {
    res.status(200).sendFile(indexPath);
  } else {
    res.status(503).json({ 
      error: 'Service unavailable',
      message: 'Application not built. Run npm run build first.',
      timestamp: new Date().toISOString()
    });
  }
});

// Start server
app.listen(port, '0.0.0.0', () => {
  console.log(`✅ Server running on http://0.0.0.0:${port}`);
  console.log(`✅ Health check: http://0.0.0.0:${port}/health`);
  console.log(`✅ Serving static files from: ${distPath}`);
  if (fs.existsSync(indexPath)) {
    console.log(`✅ Frontend app ready`);
  } else {
    console.log(`⚠️  Warning: dist/client/index.html not found. Run 'npm run build' first.`);
  }
});
