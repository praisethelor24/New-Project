// BackendTutorial/index.js
// Main server entry point
// This file starts the Express server and brings everything together

require('dotenv').config(); // Load environment variables from .env

const express = require('express');
const cors = require('cors');
const { logRequest } = require('./middleware');
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 5000;

// ===== MIDDLEWARE SETUP =====

// Enable CORS (Cross-Origin Resource Sharing)
// This allows the frontend to call the backend from different domains/ports
app.use(cors());

// Parse incoming JSON requests
app.use(express.json());

// Log all requests
app.use(logRequest);

// ===== ROUTES =====

// Mount all API routes under /api prefix
app.use('/api', routes);

// Health check endpoint (used to test if server is running)
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler (catch-all for undefined routes)
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler (catches errors thrown in routes)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

// ===== START SERVER =====

app.listen(PORT, () => {
  console.log(`✓ SHMS Backend running on http://localhost:${PORT}`);
  console.log(`✓ Environment: ${process.env.NODE_ENV}`);
  console.log(`✓ Health check: http://localhost:${PORT}/health`);
});

module.exports = app; // Export for testing
