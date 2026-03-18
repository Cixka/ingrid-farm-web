import { Pool } from 'pg';
import { createLogger } from '@kenya-ecommerce/shared';

const logger = createLogger('products-db');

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
      CREATE TABLE IF NOT EXISTS products (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        sku VARCHAR(50) UNIQUE NOT NULL,
        name_en VARCHAR(255) NOT NULL,
        name_sw VARCHAR(255),
        name_zh VARCHAR(255),
        description_en TEXT NOT NULL,
        description_sw TEXT,
        description_zh TEXT,
        category VARCHAR(50) NOT NULL,
        subcategory VARCHAR(100),
        price DECIMAL(10, 2) NOT NULL CHECK (price > 0),
        currency VARCHAR(3) DEFAULT 'KES',
        images TEXT[] NOT NULL,
        stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
        unit VARCHAR(20) NOT NULL,
        weight DECIMAL(10, 2),
        origin VARCHAR(100),
        is_featured BOOLEAN DEFAULT false,
        is_available BOOLEAN DEFAULT true,
        tags TEXT[],
        nutritional_info JSONB,
        sales_count INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
      CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
      CREATE INDEX IF NOT EXISTS idx_products_is_available ON products(is_available);
      CREATE INDEX IF NOT EXISTS idx_products_is_featured ON products(is_featured);
      CREATE INDEX IF NOT EXISTS idx_products_price ON products(price);
      CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at DESC);

      CREATE TABLE IF NOT EXISTS categories (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) UNIQUE NOT NULL,
        display_name_en VARCHAR(100) NOT NULL,
        display_name_sw VARCHAR(100),
        display_name_zh VARCHAR(100),
        description_en TEXT,
        description_sw TEXT,
        description_zh TEXT,
        parent_category VARCHAR(100),
        image_url TEXT,
        sort_order INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Insert default categories
      INSERT INTO categories (name, display_name_en, display_name_sw, display_name_zh, parent_category)
      VALUES 
        ('farm_products', 'Farm Products', 'Mazao ya Shamba', '农产品', NULL),
        ('chinese_food', 'Chinese Food', 'Chakula cha Kichina', '中国食品', NULL),
        ('vegetables', 'Vegetables', 'Mboga', '蔬菜', 'farm_products'),
        ('fruits', 'Fruits', 'Matunda', '水果', 'farm_products'),
        ('grains', 'Grains', 'Nafaka', '谷物', 'farm_products'),
        ('spices', 'Spices', 'Viungo', '香料', 'farm_products'),
        ('sauces', 'Sauces', 'Mchuzi', '酱料', 'chinese_food'),
        ('noodles', 'Noodles', 'Tambi', '面条', 'chinese_food')
      ON CONFLICT (name) DO NOTHING;

      -- Trigger to update updated_at
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql';

      DROP TRIGGER IF EXISTS update_products_updated_at ON products;
      CREATE TRIGGER update_products_updated_at
        BEFORE UPDATE ON products
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    `);
    
    logger.info('Products database tables initialized');
    client.release();
  } catch (error) {
    logger.error('Database initialization failed', error as Error);
    throw error;
  }
}
