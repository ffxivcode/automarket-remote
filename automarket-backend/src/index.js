import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { WebSocketServer } from 'ws';
import http from 'http';
import dotenv from 'dotenv';

// Import routes
import authRoutes from './routes/auth.js';
import pluginRoutes from './routes/plugin.js';
import configRoutes from './routes/config.js';
import itemsRoutes from './routes/items.js';
import controlRoutes from './routes/control.js';

// Import middleware
import { rateLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';

// Import services
import { setupWebSocket } from './services/websocket.js';
import { initDatabase, checkDatabaseConnection } from './services/init-db.js';

// Load environment variables
dotenv.config();

// Initialize database
console.log('Connecting to database...');
const dbConnected = await checkDatabaseConnection();
if (!dbConnected) {
  console.error('Failed to connect to database. Exiting...');
  process.exit(1);
}

await initDatabase();

const app = express();
const PORT = process.env.PORT || 3000;

// Create HTTP server
const server = http.createServer(app);

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
app.use(rateLimiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/plugin', pluginRoutes);
app.use('/api/config', configRoutes);
app.use('/api/items', itemsRoutes);
app.use('/api/control', controlRoutes);

// Error handling middleware (must be last)
app.use(errorHandler);

// Setup WebSocket
const wss = new WebSocketServer({ server });
setupWebSocket(wss);

// Start server
server.listen(PORT, () => {
  console.log('╔═══════════════════════════════════════╗');
  console.log('║   AutoMarket Backend API Server       ║');
  console.log('╚═══════════════════════════════════════╝');
  console.log('');
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 WebSocket server ready`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
  console.log(`🔒 CORS origin: ${process.env.CORS_ORIGIN || 'http://localhost:5173'}`);
  console.log('');
  console.log('API Endpoints:');
  console.log(`  POST   /api/auth/register`);
  console.log(`  POST   /api/auth/login`);
  console.log(`  POST   /api/auth/instances`);
  console.log(`  GET    /api/auth/instances`);
  console.log(`  GET    /health`);
  console.log('');
  console.log('Ready to accept connections! 🎉');
  console.log('');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\nSIGINT received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
