import { Pool } from 'pg';
import { createLogger } from '@kenya-ecommerce/shared';

const logger = createLogger('inventory-db');

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export async function initDatabase() {
  try {
    const client = await pool.connect();
    logger.info('Database connected successfully');
    
    await client.query(`
      CREATE TABLE IF NOT EXISTS warehouses (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        location VARCHAR(255) NOT NULL,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS inventory (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        product_id UUID NOT NULL,
        warehouse_id UUID NOT NULL REFERENCES warehouses(id),
        quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
        reserved_quantity INTEGER NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
        available_quantity INTEGER GENERATED ALWAYS AS (quantity - reserved_quantity) STORED,
        reorder_level INTEGER DEFAULT 10,
        reorder_quantity INTEGER DEFAULT 50,
        last_restocked TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(product_id, warehouse_id),
        CHECK (reserved_quantity <= quantity)
      );

      CREATE INDEX IF NOT EXISTS idx_inventory_product_id ON inventory(product_id);
      CREATE INDEX IF NOT EXISTS idx_inventory_warehouse_id ON inventory(warehouse_id);
      CREATE INDEX IF NOT EXISTS idx_inventory_available ON inventory(available_quantity);

      CREATE TABLE IF NOT EXISTS stock_reservations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        product_id UUID NOT NULL,
        order_id UUID NOT NULL,
        warehouse_id UUID NOT NULL REFERENCES warehouses(id),
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        reserved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        expires_at TIMESTAMP NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'active',
        CHECK (status IN ('active', 'released', 'fulfilled'))
      );

      CREATE INDEX IF NOT EXISTS idx_reservations_order_id ON stock_reservations(order_id);
      CREATE INDEX IF NOT EXISTS idx_reservations_product_id ON stock_reservations(product_id);
      CREATE INDEX IF NOT EXISTS idx_reservations_status ON stock_reservations(status);
      CREATE INDEX IF NOT EXISTS idx_reservations_expires_at ON stock_reservations(expires_at);

      CREATE TABLE IF NOT EXISTS inventory_transactions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        product_id UUID NOT NULL,
        warehouse_id UUID NOT NULL REFERENCES warehouses(id),
        transaction_type VARCHAR(20) NOT NULL,
        quantity INTEGER NOT NULL,
        reference_id UUID,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CHECK (transaction_type IN ('restock', 'sale', 'transfer_in', 'transfer_out', 'adjustment', 'return'))
      );

      CREATE INDEX IF NOT EXISTS idx_transactions_product_id ON inventory_transactions(product_id);
      CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON inventory_transactions(created_at DESC);

      -- Insert default warehouse
      INSERT INTO warehouses (name, location) 
      VALUES ('Main Warehouse', 'Nairobi, Kenya')
      ON CONFLICT DO NOTHING;

      -- Trigger to update updated_at
      CREATE OR REPLACE FUNCTION update_inventory_updated_at()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql';

      DROP TRIGGER IF EXISTS update_inventory_updated_at_trigger ON inventory;
      CREATE TRIGGER update_inventory_updated_at_trigger
        BEFORE UPDATE ON inventory
        FOR EACH ROW
        EXECUTE FUNCTION update_inventory_updated_at();
    `);
    
    logger.info('Inventory database tables initialized');
    client.release();
  } catch (error) {
    logger.error('Database initialization failed', error as Error);
    throw error;
  }
}
