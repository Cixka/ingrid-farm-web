import { Pool } from 'pg';
import { createLogger } from '@kenya-ecommerce/shared';

const logger = createLogger('orders-db');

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
      CREATE SEQUENCE IF NOT EXISTS order_number_seq START 1;

      CREATE TABLE IF NOT EXISTS orders (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_number VARCHAR(50) UNIQUE NOT NULL,
        user_id UUID NOT NULL,
        subtotal DECIMAL(10, 2) NOT NULL CHECK (subtotal >= 0),
        tax DECIMAL(10, 2) NOT NULL CHECK (tax >= 0),
        delivery_fee DECIMAL(10, 2) NOT NULL CHECK (delivery_fee >= 0),
        discount DECIMAL(10, 2) NOT NULL DEFAULT 0 CHECK (discount >= 0),
        total DECIMAL(10, 2) NOT NULL CHECK (total >= 0),
        currency VARCHAR(3) DEFAULT 'KES',
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        payment_method VARCHAR(20) NOT NULL,
        payment_status VARCHAR(20) NOT NULL DEFAULT 'pending',
        delivery_address JSONB NOT NULL,
        delivery_instructions TEXT,
        tracking_number VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        estimated_delivery TIMESTAMP,
        CHECK (status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
        CHECK (payment_method IN ('mpesa', 'card', 'cash_on_delivery')),
        CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded'))
      );

      CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
      CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
      CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_orders_order_number ON orders(order_number);

      CREATE TABLE IF NOT EXISTS order_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        product_id UUID NOT NULL,
        product_name VARCHAR(255) NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        unit_price DECIMAL(10, 2) NOT NULL CHECK (unit_price >= 0),
        total_price DECIMAL(10, 2) NOT NULL CHECK (total_price >= 0),
        sku VARCHAR(50) NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
      CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON order_items(product_id);

      CREATE TABLE IF NOT EXISTS order_status_history (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        old_status VARCHAR(20),
        new_status VARCHAR(20) NOT NULL,
        changed_by UUID,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_status_history_order_id ON order_status_history(order_id);

      CREATE OR REPLACE FUNCTION update_orders_updated_at()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql';

      DROP TRIGGER IF EXISTS update_orders_updated_at_trigger ON orders;
      CREATE TRIGGER update_orders_updated_at_trigger
        BEFORE UPDATE ON orders
        FOR EACH ROW
        EXECUTE FUNCTION update_orders_updated_at();
    `);
    
    logger.info('Orders database tables initialized');
    client.release();
  } catch (error) {
    logger.error('Database initialization failed', error as Error);
    throw error;
  }
}
