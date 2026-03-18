import express from 'express';
import dotenv from 'dotenv';
import { logger } from '@ecommerce/shared/utils/logger';
import { errorHandler } from './middleware/errorHandler';
import notificationsRoutes from './routes/notifications.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3008;

app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'notifications' });
});

// Routes
app.use('/api/notifications', notificationsRoutes);

// Error handler
app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`📧 Notifications Service running on port ${PORT}`);
});
