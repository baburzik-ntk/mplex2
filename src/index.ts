// backend/src/index.ts - Updated with webhook raw body middleware fix
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { initializeFirebase } from './services/firebase';
import { initializeRedis } from './services/redis';
import { setupSocketHandlers } from './socket/handlers';
import { metricsMiddleware } from './middleware/metrics';

// Import routes
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import matchRoutes from './routes/matches';
import tournamentRoutes from './routes/tournaments';
import paymentRoutes from './routes/payments';
import healthRoutes from './routes/health';
import bookingRoutes from './routes/bookings';
import creditRoutes from './routes/credits';
import adminRoutes from './routes/admin';
import statsRoutes from './routes/stats';
import classesRouter from './routes/classes';
import classPaymentRoutes from './routes/class-payments'; 

// Load environment variables
dotenv.config();

console.log('🔍 Environment Debug:');
console.log('📁 Current working directory:', process.cwd());
console.log('🔑 JWT_SECRET loaded:', !!process.env.JWT_SECRET);
console.log('🔑 STRIPE_SECRET_KEY loaded:', !!process.env.STRIPE_SECRET_KEY);
console.log('🔑 STRIPE_SECRET_KEY value:', process.env.STRIPE_SECRET_KEY?.substring(0, 20) + '...');
console.log('🔑 STRIPE_WEBHOOK_SECRET loaded:', !!process.env.STRIPE_WEBHOOK_SECRET);
console.log('🔑 All Stripe env vars:', Object.keys(process.env).filter(key => key.includes('STRIPE')));

const app = express();
const httpServer = createServer(app);

// Initialize Socket.IO with CORS
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3001'],
    credentials: true
  }
});

// CRITICAL: Configure middleware in the correct order
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3001'],
  credentials: true
}));

// ✅ WEBHOOK FIX: Raw body middleware MUST come before express.json()
// This specific route needs raw body data for Stripe signature verification
app.use('/api/class-payments/stripe-webhook', express.raw({ type: 'application/json' }));

// General JSON middleware for all other routes
app.use(express.json());

// Metrics middleware
app.use(metricsMiddleware);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/tournaments', tournamentRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/credits', creditRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/classes', classesRouter);
app.use('/api/class-payments', classPaymentRoutes);
app.use('/users', adminRoutes); // This allows /users to work
app.use('/profile', authRoutes); // This allows /profile to work

// Root endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: 'Machine.Complex API Server',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth/[login|register]',
      users: '/api/users',
      matches: '/api/matches',
      tournaments: '/api/tournaments',
      bookings: '/api/bookings',
      credits: '/api/credits',
      admin: '/api/admin',
      classes: '/api/classes',
      classPayments: '/api/class-payments'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Error handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('❌ Server Error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Initialize services and start server
async function startServer() {
  try {
    console.log('🚀 Starting Machine.Complex server...');
    
    // Initialize Firebase
    await initializeFirebase();
    
    // Initialize Redis (optional - continues even if it fails)
    try {
      await initializeRedis();
    } catch (redisError) {
      console.log('⚠️ Redis initialization failed (continuing without Redis):', redisError);
    }
    
    // Setup Socket.IO handlers
    setupSocketHandlers(io);
    
    const PORT = process.env.PORT || 3000;
    httpServer.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 CORS enabled for: ${process.env.CORS_ORIGIN || 'http://localhost:3001'}`);
      console.log(`🔔 Webhook endpoint: http://localhost:${PORT}/api/class-payments/stripe-webhook`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, closing HTTP server...');
  httpServer.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, closing HTTP server...');
  httpServer.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

// Start the server
startServer();