// server/server.js
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { store } from './data/store.js';
import { initializeDatabase, isMysqlConnected, getDatabaseStatus, DB_CONFIG } from './config/db.js';

// Import Routes
import authRoutes from './routes/authRoutes.js';
import reservationRoutes from './routes/reservationRoutes.js';
import waitlistRoutes from './routes/waitlistRoutes.js';
import tableRoutes from './routes/tableRoutes.js';
import menuRoutes from './routes/menuRoutes.js';
import statsRoutes from './routes/statsRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/waitlist', waitlistRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/stats', statsRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Friends Cafe Backend API',
    database: isMysqlConnected() ? `MySQL Connected (${DB_CONFIG.database})` : 'Local Store Active (MySQL Offline)',
    databaseEngine: isMysqlConnected() ? 'MySQL' : 'Local JSON Fallback',
    uptime: `${Math.floor(process.uptime())}s`,
    timestamp: new Date().toISOString(),
    version: '2.0.0'
  });
});

// Database status & metrics endpoint
app.get('/api/db-status', async (req, res) => {
  const status = await getDatabaseStatus();
  res.json({
    success: true,
    ...status
  });
});

// Reset database to initial sample data
app.post('/api/reset', async (req, res) => {
  await store.reset();
  res.json({
    success: true,
    message: 'Database reset to default seed data successfully.',
    database: isMysqlConnected() ? 'MySQL' : 'Local JSON Store'
  });
});

// 404 handler for API routes
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint ${req.method} ${req.originalUrl} not found.`
  });
});

// Global Error Handler
app.use((err, req, res, _next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal Server Error',
    error: err.message
  });
});

// Initialize MySQL Database on boot
initializeDatabase().catch((err) => {
  console.error('Error during initial database initialization:', err.message);
});

// Start Server
const server = app.listen(PORT, () => {
  console.log(`
  🍽️  ======================================================
  🍽️  FRIENDS CAFE - BACKEND NODE.JS API
  🍽️  ======================================================
  🚀  Server running live at: http://localhost:${PORT}
  📡  API Health Check:      http://localhost:${PORT}/api/health
  🐬  MySQL DB Status:       http://localhost:${PORT}/api/db-status
  📋  Reservations:          http://localhost:${PORT}/api/reservations
  ⏱️   Waitlist:              http://localhost:${PORT}/api/waitlist
  🪑  Tables:                http://localhost:${PORT}/api/tables
  🍷  Menu:                  http://localhost:${PORT}/api/menu
  📊  Stats & Analytics:     http://localhost:${PORT}/api/stats
  🔐  Auth & Customers:      http://localhost:${PORT}/api/auth
  ==========================================================
  `);
});

// Graceful shutdown handling
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('Server terminated cleanly.');
  });
});

export default app;
