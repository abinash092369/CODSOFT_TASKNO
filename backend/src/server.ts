import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'path';
import config from './core/config/config';
import connectDB from './core/database/db';
import logger from './core/logger/logger';

// Security Middlewares
import {
  corsMiddleware,
  helmetMiddleware,
  compressionMiddleware,
  rateLimiterMiddleware
} from './core/config/security';

// Logging Middleware
import loggingMiddleware from './core/middleware/loggingMiddleware';

// Global Error Middleware
import globalErrorHandler from './core/middleware/errorMiddleware';
import { NotFoundError } from './core/errors/appErrors';

// Domain Routers
import { authRoutes } from './modules/auth';
import { productRoutes } from './modules/products';
import { orderRoutes } from './modules/orders';
import { paymentRoutes } from './modules/payments';

const app = express();

// Set up security & standard middlewares
app.use(helmetMiddleware());
app.use(corsMiddleware());
app.use(compressionMiddleware());
app.use(express.json());
app.use(cookieParser());
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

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
