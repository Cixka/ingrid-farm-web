import cron from 'node-cron';
import { InventoryService } from '../services/inventory.service';
import { createLogger } from '@kenya-ecommerce/shared';

const logger = createLogger('inventory-jobs');
const inventoryService = new InventoryService();

export function startBackgroundJobs() {
  // Release expired reservations every 5 minutes
  cron.schedule('*/5 * * * *', async () => {
    try {
      const released = await inventoryService.releaseExpiredReservations();
      if (released > 0) {
        logger.info(`Released ${released} expired reservations`);
      }
    } catch (error) {
      logger.error('Failed to release expired reservations', error as Error);
    }
  });

  logger.info('Background jobs started');
}
