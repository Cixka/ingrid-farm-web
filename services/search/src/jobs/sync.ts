import { Pool } from 'pg';
import { elasticsearchService } from '../services/elasticsearch.service';
import { logger } from '@ecommerce/shared/utils/logger';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function syncProductsToElasticsearch() {
  const client = await pool.connect();
  
  try {
    logger.info('Starting product sync to Elasticsearch...');
    
    const result = await client.query(`
      SELECT 
        id, sku, name_en, name_sw, name_zh,
        description_en, description_sw, description_zh,
        category, subcategory, price, stock_quantity,
        origin, tags, is_featured, created_at
      FROM products
      WHERE deleted_at IS NULL
    `);
    
    if (result.rows.length === 0) {
      logger.info('No products to sync');
      return;
    }
    
    await elasticsearchService.bulkIndexProducts(result.rows);
    
    logger.info(`Successfully synced ${result.rows.length} products to Elasticsearch`);
  } catch (error) {
    logger.error('Error syncing products to Elasticsearch:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Run sync if called directly
if (require.main === module) {
  syncProductsToElasticsearch()
    .then(() => {
      logger.info('Sync completed');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('Sync failed:', error);
      process.exit(1);
    });
}
