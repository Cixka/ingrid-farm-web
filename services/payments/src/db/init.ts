import { Pool } from 'pg';
import { createLogger } from '@kenya-ecommerce/shared';

const logger = createLogger('payments-db');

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
      CREATE TABLE IF NOT EXISTS payment_transactions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id UUID NOT NULL,
        transaction_ref VARCHAR(100) UNIQUE NOT NULL,
        checkout_request_id VARCHAR(100),
        mpesa_receipt_number VARCHAR(100),
        amount DECIMAL(10, 2) NOT NULL CHECK (amount > 0),
        phone_number VARCHAR(20),
        payment_method VARCHAR(20) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        result_code VARCHAR(10),
        result_desc TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP,
        CHECK (payment_method IN ('mpesa', 'card', 'cash_on_delivery')),
        CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'refunded'))
      );

      CREATE INDEX IF NOT EXISTS idx_transactions_order_id ON payment_transactions(order_id);
      CREATE INDEX IF NOT EXISTS idx_transactions_ref ON payment_transactions(transaction_ref);
      CREATE INDEX IF NOT EXISTS idx_transactions_checkout_id ON payment_transactions(checkout_request_id);
      CREATE INDEX IF NOT EXISTS idx_transactions_status ON payment_transactions(status);

      CREATE TABLE IF NOT EXISTS payment_webhooks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        provider VARCHAR(20) NOT NULL,
        payload JSONB NOT NULL,
        signature VARCHAR(500),
        processed BOOLEAN DEFAULT false,
        transaction_id UUID REFERENCES payment_transactions(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        processed_at TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_webhooks_processed ON payment_webhooks(processed);
      CREATE INDEX IF NOT EXISTS idx_webhooks_created_at ON payment_webhooks(created_at DESC);

      CREATE OR REPLACE FUNCTION update_payment_updated_at()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql';

      DROP TRIGGER IF EXISTS update_payment_updated_at_trigger ON payment_transactions;
      CREATE TRIGGER update_payment_updated_at_trigger
        BEFORE UPDATE ON payment_transactions
        FOR EACH ROW
        EXECUTE FUNCTION update_payment_updated_at();
    `);
    
    logger.info('Payments database tables initialized');
    client.release();
  } catch (error) {
    logger.error('Database initialization failed', error as Error);
    throw error;
  }
}
