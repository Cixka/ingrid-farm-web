import express from 'express';
import dotenv from 'dotenv';
import { logger } from '@ecommerce/shared/utils/logger';
import { errorHandler } from './middleware/errorHandler';
import { elasticsearchService } from './services/elasticsearch.service';
import searchRoutes from './routes/search.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3007;

app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'search' });
});

// Routes
app.use('/api/search', searchRoutes);

// Error handler
app.use(errorHandler);

// Initialize Elasticsearch and start server
async function start() {
  try {
    await elasticsearchService.initializeIndex();
    logger.info('Elasticsearch initialized');
    
    app.listen(PORT, () => {
      logger.info(`🔍 Search Service running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start Search Service:', error);
    process.exit(1);
  }
}

start();
