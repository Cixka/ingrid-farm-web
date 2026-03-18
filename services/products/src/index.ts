import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { createLogger } from '@kenya-ecommerce/shared';
import { errorHandler } from './middleware/errorHandler';
import productRoutes from './routes/product.routes';
import categoryRoutes from './routes/category.routes';
import { initDatabase } from './db/init';
import { initRedis } from './db/redis';
import { initCommentsTable } from './db/comments';
import commentRoutes from './routes/comments.routes';

dotenv.config();

const app = express();
const logger = createLogger('products-service');
const PORT = process.env.PORT || 3002;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'products-service' });
});

// Routes
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/comments', commentRoutes);

// Error handling
app.use(errorHandler);

// Start server
async function start() {
  try {
    await initDatabase();
    await initRedis();
    await initCommentsTable();
    
    app.listen(PORT, () => {
      logger.info(`Products service listening on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start products service', error as Error);
    process.exit(1);
  }
}

start();
