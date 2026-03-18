import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { createProxyMiddleware } from 'http-proxy-middleware';
import dotenv from 'dotenv';
import { logger } from '@ecommerce/shared/utils/logger';
import { errorHandler } from './middleware/errorHandler';
import { authenticate, optionalAuth, requireRole, AuthRequest } from './middleware/authenticate';
import { routes } from './config/routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());

// CORS configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN?.split(',') || '*',
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Global rate limiting
const globalLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(globalLimiter);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// API version
app.get('/api', (req, res) => {
  res.json({
    name: 'Kenya Farm E-Commerce API Gateway',
    version: '1.0.0',
    services: {
      auth: process.env.AUTH_SERVICE_URL,
      products: process.env.PRODUCTS_SERVICE_URL,
      cart: process.env.CART_SERVICE_URL,
      inventory: process.env.INVENTORY_SERVICE_URL,
      orders: process.env.ORDERS_SERVICE_URL,
      payments: process.env.PAYMENTS_SERVICE_URL,
    },
  });
});

// Setup routes with authentication and proxying
routes.forEach((route) => {
  const middlewares: any[] = [];
  
  // Add authentication middleware
  if (route.auth === 'required') {
    middlewares.push(authenticate);
  } else if (route.auth === 'optional') {
    middlewares.push(optionalAuth);
  }
  
  // Add role-based access control
  if (route.roles && route.roles.length > 0) {
    middlewares.push(requireRole(...route.roles));
  }
  
  // Add route-specific rate limiting
  if (route.rateLimit) {
    const routeLimiter = rateLimit({
      windowMs: route.rateLimit.windowMs,
      max: route.rateLimit.max,
      message: 'Too many requests to this endpoint',
    });
    middlewares.push(routeLimiter);
  }
  
  // Add proxy middleware
  middlewares.push(
    createProxyMiddleware({
      target: route.target,
      changeOrigin: true,
      onProxyReq: (proxyReq, req: AuthRequest) => {
        // Forward user information to downstream services
        if (req.user) {
          proxyReq.setHeader('X-User-Id', req.user.id);
          proxyReq.setHeader('X-User-Email', req.user.email);
          proxyReq.setHeader('X-User-Role', req.user.role);
        }
        
        // Log request
        logger.info(`Proxying ${req.method} ${req.path} to ${route.target}`);
      },
      onError: (err, req, res) => {
        logger.error('Proxy error:', {
          error: err.message,
          path: req.url,
          target: route.target,
        });
        
        res.status(502).json({
          success: false,
          error: {
            message: 'Service temporarily unavailable',
            code: 'SERVICE_UNAVAILABLE',
          },
        });
      },
    })
  );
  
  app.use(route.path, ...middlewares);
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      message: 'Route not found',
      code: 'NOT_FOUND',
    },
  });
});

// Error handler
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  logger.info(`🚀 API Gateway running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV}`);
  logger.info('Configured routes:');
  routes.forEach((route) => {
    logger.info(`  ${route.path} -> ${route.target} (auth: ${route.auth || 'none'})`);
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});
