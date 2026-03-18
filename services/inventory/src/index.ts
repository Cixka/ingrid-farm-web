import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { createLogger } from '@kenya-ecommerce/shared';
import { errorHandler } from './middleware/errorHandler';
import inventoryRoutes from './routes/inventory.routes';
import { initDatabase } from './db/init';
import { startBackgroundJobs } from './jobs';

dotenv.config();

const app = express();
const logger = createLogger('inventory-service');
const PORT = process.env.PORT || 3004;

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'inventory-service' });
});

app.use('/api/inventory', inventoryRoutes);
app.use(errorHandler);

async function start() {
  try {
    await initDatabase();
    startBackgroundJobs();
    
    app.listen(PORT, () => {
      logger.info(`Inventory service listening on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start inventory service', error as Error);
    process.exit(1);
  }
}

start();
