import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { createLogger } from '@kenya-ecommerce/shared';
import { errorHandler } from './middleware/errorHandler';
import { authenticate } from './middleware/authenticate';
import cartRoutes from './routes/cart.routes';
import { initRedis } from './db/redis';

dotenv.config();

const app = express();
const logger = createLogger('cart-service');
const PORT = process.env.PORT || 3003;

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'cart-service' });
});

app.use('/api/cart', authenticate, cartRoutes);
app.use(errorHandler);

async function start() {
  try {
    await initRedis();
    app.listen(PORT, () => {
      logger.info(`Cart service listening on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start cart service', error as Error);
    process.exit(1);
  }
}

start();
