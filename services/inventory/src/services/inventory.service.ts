import { pool } from '../db/init';
import {
  NotFoundError,
  ValidationError,
  ConflictError,
  createLogger,
} from '@kenya-ecommerce/shared';

const logger = createLogger('inventory-service');
const RESERVATION_EXPIRY_MINUTES = parseInt(process.env.RESERVATION_EXPIRY_MINUTES || '30');

export class InventoryService {
  async checkAvailability(productId: string, quantity: number, warehouseId?: string) {
    let query = `
      SELECT SUM(available_quantity) as total_available
      FROM inventory
      WHERE product_id = $1
    `;
    const params: any[] = [productId];

    if (warehouseId) {
      query += ' AND warehouse_id = $2';
      params.push(warehouseId);
    }

    const result = await pool.query(query, params);
    const available = parseInt(result.rows[0]?.total_available || '0');

    return {
      product_id: productId,
      available: available >= quantity,
      available_quantity: available,
      requested_quantity: quantity,
    };
  }

  async reserveStock(productId: string, quantity: number, orderId: string, warehouseId?: string) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Find warehouse with sufficient stock
      let warehouse = warehouseId;
      if (!warehouse) {
        const warehouseResult = await client.query(
          `SELECT warehouse_id FROM inventory 
           WHERE product_id = $1 AND available_quantity >= $2 
           ORDER BY available_quantity DESC LIMIT 1`,
          [productId, quantity]
        );

        if (warehouseResult.rows.length === 0) {
          throw new ValidationError('Insufficient stock available');
        }

        warehouse = warehouseResult.rows[0].warehouse_id;
      }

      // Lock inventory row for update
      const inventoryResult = await client.query(
        `SELECT * FROM inventory 
         WHERE product_id = $1 AND warehouse_id = $2 
         FOR UPDATE`,
        [productId, warehouse]
      );

      if (inventoryResult.rows.length === 0) {
        throw new NotFoundError('Inventory record');
      }

      const inventory = inventoryResult.rows[0];

      if (inventory.available_quantity < quantity) {
        throw new ValidationError('Insufficient stock available');
      }

      // Update reserved quantity
      await client.query(
        `UPDATE inventory 
         SET reserved_quantity = reserved_quantity + $1 
         WHERE product_id = $2 AND warehouse_id = $3`,
        [quantity, productId, warehouse]
      );

      // Create reservation
      const expiresAt = new Date(Date.now() + RESERVATION_EXPIRY_MINUTES * 60000);
      const reservationResult = await client.query(
        `INSERT INTO stock_reservations 
         (product_id, order_id, warehouse_id, quantity, expires_at, status)
         VALUES ($1, $2, $3, $4, $5, 'active')
         RETURNING *`,
        [productId, orderId, warehouse, quantity, expiresAt]
      );

      // Log transaction
      await client.query(
        `INSERT INTO inventory_transactions 
         (product_id, warehouse_id, transaction_type, quantity, reference_id, notes)
         VALUES ($1, $2, 'sale', $3, $4, 'Stock reserved for order')`,
        [productId, warehouse, -quantity, orderId]
      );

      await client.query('COMMIT');

      logger.info('Stock reserved', { productId, orderId, quantity, warehouse });

      return reservationResult.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async releaseStock(productId: string, quantity: number, orderId: string) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Find active reservation
      const reservationResult = await client.query(
        `SELECT * FROM stock_reservations 
         WHERE product_id = $1 AND order_id = $2 AND status = 'active'
         FOR UPDATE`,
        [productId, orderId]
      );

      if (reservationResult.rows.length === 0) {
        throw new NotFoundError('Active reservation');
      }

      const reservation = reservationResult.rows[0];

      // Update inventory
      await client.query(
        `UPDATE inventory 
         SET reserved_quantity = reserved_quantity - $1 
         WHERE product_id = $2 AND warehouse_id = $3`,
        [reservation.quantity, productId, reservation.warehouse_id]
      );

      // Update reservation status
      await client.query(
        `UPDATE stock_reservations 
         SET status = 'released' 
         WHERE id = $1`,
        [reservation.id]
      );

      // Log transaction
      await client.query(
        `INSERT INTO inventory_transactions 
         (product_id, warehouse_id, transaction_type, quantity, reference_id, notes)
         VALUES ($1, $2, 'return', $3, $4, 'Stock released from cancelled order')`,
        [productId, reservation.warehouse_id, reservation.quantity, orderId]
      );

      await client.query('COMMIT');

      logger.info('Stock released', { productId, orderId, quantity });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async fulfillStock(productId: string, orderId: string) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Find active reservation
      const reservationResult = await client.query(
        `SELECT * FROM stock_reservations 
         WHERE product_id = $1 AND order_id = $2 AND status = 'active'
         FOR UPDATE`,
        [productId, orderId]
      );

      if (reservationResult.rows.length === 0) {
        throw new NotFoundError('Active reservation');
      }

      const reservation = reservationResult.rows[0];

      // Update inventory - deduct from both quantity and reserved
      await client.query(
        `UPDATE inventory 
         SET quantity = quantity - $1,
             reserved_quantity = reserved_quantity - $1
         WHERE product_id = $2 AND warehouse_id = $3`,
        [reservation.quantity, productId, reservation.warehouse_id]
      );

      // Update reservation status
      await client.query(
        `UPDATE stock_reservations 
         SET status = 'fulfilled' 
         WHERE id = $1`,
        [reservation.id]
      );

      // Check if reorder needed
      const inventoryResult = await client.query(
        `SELECT * FROM inventory 
         WHERE product_id = $1 AND warehouse_id = $2`,
        [productId, reservation.warehouse_id]
      );

      const inventory = inventoryResult.rows[0];
      if (inventory.available_quantity <= inventory.reorder_level) {
        logger.warn('Low stock alert', {
          productId,
          warehouse: reservation.warehouse_id,
          available: inventory.available_quantity,
          reorderLevel: inventory.reorder_level,
        });
        // In production, trigger notification service
      }

      await client.query('COMMIT');

      logger.info('Stock fulfilled', { productId, orderId });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async updateStock(productId: string, warehouseId: string, quantity: number, operation: 'add' | 'set') {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Check if inventory record exists
      const existingResult = await client.query(
        'SELECT * FROM inventory WHERE product_id = $1 AND warehouse_id = $2',
        [productId, warehouseId]
      );

      let newQuantity = quantity;

      if (existingResult.rows.length === 0) {
        // Create new inventory record
        await client.query(
          `INSERT INTO inventory (product_id, warehouse_id, quantity, reserved_quantity)
           VALUES ($1, $2, $3, 0)`,
          [productId, warehouseId, quantity]
        );
      } else {
        const current = existingResult.rows[0];
        
        if (operation === 'add') {
          newQuantity = current.quantity + quantity;
        }

        if (newQuantity < current.reserved_quantity) {
          throw new ValidationError('Cannot reduce quantity below reserved amount');
        }

        await client.query(
          `UPDATE inventory 
           SET quantity = $1, last_restocked = CURRENT_TIMESTAMP 
           WHERE product_id = $2 AND warehouse_id = $3`,
          [newQuantity, productId, warehouseId]
        );
      }

      // Log transaction
      await client.query(
        `INSERT INTO inventory_transactions 
         (product_id, warehouse_id, transaction_type, quantity, notes)
         VALUES ($1, $2, $3, $4, $5)`,
        [productId, warehouseId, operation === 'add' ? 'restock' : 'adjustment', quantity, 
         operation === 'add' ? 'Stock added' : 'Stock adjusted']
      );

      await client.query('COMMIT');

      logger.info('Stock updated', { productId, warehouseId, quantity, operation });

      return await this.getStockLevel(productId, warehouseId);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getStockLevel(productId: string, warehouseId?: string) {
    let query = `
      SELECT i.*, w.name as warehouse_name, w.location as warehouse_location
      FROM inventory i
      JOIN warehouses w ON i.warehouse_id = w.id
      WHERE i.product_id = $1
    `;
    const params: any[] = [productId];

    if (warehouseId) {
      query += ' AND i.warehouse_id = $2';
      params.push(warehouseId);
    }

    const result = await pool.query(query, params);

    if (result.rows.length === 0 && warehouseId) {
      throw new NotFoundError('Inventory record');
    }

    return result.rows;
  }

  async getLowStockProducts(threshold?: number) {
    const result = await pool.query(
      `SELECT i.*, w.name as warehouse_name
       FROM inventory i
       JOIN warehouses w ON i.warehouse_id = w.id
       WHERE i.available_quantity <= COALESCE($1, i.reorder_level)
       ORDER BY i.available_quantity ASC`,
      [threshold]
    );

    return result.rows;
  }

  async transferStock(productId: string, fromWarehouse: string, toWarehouse: string, quantity: number) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Check source warehouse stock
      const sourceResult = await client.query(
        `SELECT * FROM inventory 
         WHERE product_id = $1 AND warehouse_id = $2 
         FOR UPDATE`,
        [productId, fromWarehouse]
      );

      if (sourceResult.rows.length === 0) {
        throw new NotFoundError('Source inventory');
      }

      const source = sourceResult.rows[0];
      if (source.available_quantity < quantity) {
        throw new ValidationError('Insufficient stock in source warehouse');
      }

      // Deduct from source
      await client.query(
        `UPDATE inventory 
         SET quantity = quantity - $1 
         WHERE product_id = $2 AND warehouse_id = $3`,
        [quantity, productId, fromWarehouse]
      );

      // Add to destination
      const destResult = await client.query(
        'SELECT * FROM inventory WHERE product_id = $1 AND warehouse_id = $2',
        [productId, toWarehouse]
      );

      if (destResult.rows.length === 0) {
        await client.query(
          `INSERT INTO inventory (product_id, warehouse_id, quantity, reserved_quantity)
           VALUES ($1, $2, $3, 0)`,
          [productId, toWarehouse, quantity]
        );
      } else {
        await client.query(
          `UPDATE inventory 
           SET quantity = quantity + $1 
           WHERE product_id = $2 AND warehouse_id = $3`,
          [quantity, productId, toWarehouse]
        );
      }

      // Log transactions
      await client.query(
        `INSERT INTO inventory_transactions 
         (product_id, warehouse_id, transaction_type, quantity, notes)
         VALUES 
         ($1, $2, 'transfer_out', $3, 'Transferred to another warehouse'),
         ($1, $4, 'transfer_in', $3, 'Transferred from another warehouse')`,
        [productId, fromWarehouse, -quantity, toWarehouse]
      );

      await client.query('COMMIT');

      logger.info('Stock transferred', { productId, fromWarehouse, toWarehouse, quantity });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async releaseExpiredReservations() {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Find expired reservations
      const expiredResult = await client.query(
        `SELECT * FROM stock_reservations 
         WHERE status = 'active' AND expires_at < CURRENT_TIMESTAMP
         FOR UPDATE`
      );

      for (const reservation of expiredResult.rows) {
        // Release reserved quantity
        await client.query(
          `UPDATE inventory 
           SET reserved_quantity = reserved_quantity - $1 
           WHERE product_id = $2 AND warehouse_id = $3`,
          [reservation.quantity, reservation.product_id, reservation.warehouse_id]
        );

        // Update reservation status
        await client.query(
          `UPDATE stock_reservations 
           SET status = 'released' 
           WHERE id = $1`,
          [reservation.id]
        );

        logger.info('Expired reservation released', {
          reservationId: reservation.id,
          orderId: reservation.order_id,
          productId: reservation.product_id,
        });
      }

      await client.query('COMMIT');

      return expiredResult.rows.length;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
