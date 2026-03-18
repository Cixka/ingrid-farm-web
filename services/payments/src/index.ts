import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { createLogger } from '@kenya-ecommerce/shared';
import { errorHandler } from './middleware/errorHandler';
import paymentRoutes from './routes/payment.routes';
import webhookRoutes from './routes/webhook.routes';
import { initDatabase } from './db/init';

dotenv.config();

const app = express();
const logger = createLogger('payments-service');
const PORT = process.env.PORT || 3006;

app.use(helmet());
app.use(cors());

// Webhook routes need raw body for signature verification
app.use('/api/webhooks', express.raw({ type: 'application/json' }), webhookRoutes);

// Other routes use JSON parsing
app.use(express.json({ limit: '10mb' }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'payments-service' });
});

app.use('/api/payments', paymentRoutes);
app.use(errorHandler);

async function start() {
  try {
    await initDatabase();
    app.listen(PORT, () => {
      logger.info(`Payments service listening on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start payments service', error as Error);
    process.exit(1);
  }
}

start();
