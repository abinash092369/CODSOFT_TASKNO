const express = require('express');
const config = require('./src/core/config/config');
const connectDB = require('./src/core/database/db');
const logger = require('./src/core/logger/logger');

// Security Middlewares
const {
  corsMiddleware,
  helmetMiddleware,
  compressionMiddleware,
  rateLimiterMiddleware
} = require('./src/core/config/security');

// Logging Middleware
const loggingMiddleware = require('./src/core/middleware/loggingMiddleware');

// Global Error Middleware
const globalErrorHandler = require('./src/core/middleware/errorMiddleware');
const { NotFoundError } = require('./src/core/errors/appErrors');

// Domain Routers
const authRoutes = require('./src/modules/auth').routes;
const productRoutes = require('./src/modules/products').routes;
const orderRoutes = require('./src/modules/orders').routes;
const paymentRoutes = require('./src/modules/payments').routes;

const app = express();

// Set up security & standard middlewares
app.use(helmetMiddleware());
app.use(corsMiddleware());
app.use(compressionMiddleware());
app.use(express.json());

// Set up request logger
app.use(loggingMiddleware);

// Apply rate limiter to all APIs
app.use('/api', rateLimiterMiddleware());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Mount modular APIs
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);

// 404 Route handler
app.use('/api', (req, res, next) => {
  next(new NotFoundError('Route not found'));
});

// Global Error Handler middleware (should be last)
app.use(globalErrorHandler);

// Connect to MongoDB and start Server
connectDB().then(() => {
  app.listen(config.port, () => {
    logger.info(`NovaCart API running in ${config.env} mode on port ${config.port}`);
  });
});
