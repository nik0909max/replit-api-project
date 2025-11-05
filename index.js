const express = require('express');
const path = require('path');

const app = express();
const port = process.env.PORT || 5000;

// Health check endpoint - MUST be first
app.get('/', (req, res) => {
  res.status(200).json({ 
    status: 'healthy', 
    service: 'Stability Power Banking',
    timestamp: new Date().toISOString() 
  });
});

// API health check
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'healthy',
    timestamp: new Date().toISOString() 
  });
});

// Serve static files from the dist directory if it exists
const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));

// Fallback for SPA routing
app.get('*', (req, res) => {
  const indexPath = path.join(distPath, 'index.html');
  // If index.html exists, serve it, otherwise return API response
  require('fs').access(indexPath, require('fs').constants.F_OK, (err) => {
    if (err) {
      // No index.html, return API info
      res.json({ 
        message: 'Stability Power Banking API',
        status: 'running',
        timestamp: new Date().toISOString()
      });
    } else {
      res.sendFile(indexPath);
    }
  });
});

// Start server
app.listen(port, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${port}`);
});