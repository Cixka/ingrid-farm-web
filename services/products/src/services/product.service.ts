import { pool } from '../db/init';
import {
  cacheProduct,
  getCachedProduct,
  invalidateProductCache,
  cacheProductList,
  getCachedProductList,
  invalidateProductListCache,
} from '../db/redis';
import {
  NotFoundError,
  ValidationError,
  ConflictError,
  createLogger,
  validateSKU,
  validatePrice,
  Category,
  Language,
} from '@kenya-ecommerce/shared';

const logger = createLogger('product-service');

interface ProductFilters {
  category?: string;
  subcategory?: string;
  min_price?: number;
  max_price?: number;
  is_available?: boolean;
  is_featured?: boolean;
  origin?: string;
  tags?: string[];
}

interface Pagination {
  page: number;
  limit: number;
}

export class ProductService {
  async createProduct(data: any, vendorId: string) {
    // Validate SKU
    if (!validateSKU(data.sku)) {
      throw new ValidationError('Invalid SKU format. Use uppercase letters, numbers, and hyphens only');
    }

    // Validate price
    if (!validatePrice(data.price)) {
      throw new ValidationError('Price must be positive with max 2 decimal places');
    }

    // Validate required fields
    if (!data.name_en || !data.description_en) {
      throw new ValidationError('Product name and description required in English');
    }

    if (!data.images || data.images.length === 0) {
      throw new ValidationError('At least one product image is required');
    }

    // Check SKU uniqueness
    const existing = await pool.query('SELECT id FROM products WHERE sku = $1', [data.sku]);
    if (existing.rows.length > 0) {
      throw new ConflictError('SKU already exists');
    }

    const result = await pool.query(
      `INSERT INTO products (
        sku, name_en, name_sw, name_zh, description_en, description_sw, description_zh,
        category, subcategory, price, currency, images, stock_quantity, unit, weight,
        origin, is_featured, is_available, tags, nutritional_info
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
      RETURNING *`,
      [
        data.sku,
        data.name_en,
        data.name_sw || null,
        data.name_zh || null,
        data.description_en,
        data.description_sw || null,
        data.description_zh || null,
        data.category,
        data.subcategory || null,
        data.price,
        data.currency || 'KES',
        data.images,
        data.stock_quantity || 0,
        data.unit,
        data.weight || null,
        data.origin || null,
        data.is_featured || false,
        data.is_available !== false,
        data.tags || [],
        data.nutritional_info || null,
      ]
    );

    const product = this.formatProduct(result.rows[0]);
    
    logger.info('Product created', { productId: product.id, sku: product.sku });

    // Cache the product
    await cacheProduct(product.id, product);

    // Invalidate list caches
    await invalidateProductListCache('products:list:*');

    return product;
  }

  async getProduct(productId: string, language: Language = Language.English) {
    // Try cache first
    const cached = await getCachedProduct(productId);
    if (cached) {
      return this.translateProduct(cached, language);
    }

    const result = await pool.query('SELECT * FROM products WHERE id = $1', [productId]);

    if (result.rows.length === 0) {
      throw new NotFoundError('Product');
    }

    const product = this.formatProduct(result.rows[0]);

    // Cache the product
    await cacheProduct(productId, product);

    return this.translateProduct(product, language);
  }

  async getProducts(
    filters: ProductFilters,
    pagination: Pagination,
    language: Language = Language.English
  ) {
    const { page = 1, limit = 20 } = pagination;
    const offset = (page - 1) * limit;

    // Build cache key
    const cacheKey = `products:list:${JSON.stringify(filters)}:${page}:${limit}`;
    
    // Try cache
    const cached = await getCachedProductList(cacheKey);
    if (cached) {
      return {
        ...cached,
        products: cached.products.map((p: any) => this.translateProduct(p, language)),
      };
    }

    // Build query
    const conditions: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (filters.category) {
      conditions.push(`category = $${paramCount++}`);
      values.push(filters.category);
    }

    if (filters.subcategory) {
      conditions.push(`subcategory = $${paramCount++}`);
      values.push(filters.subcategory);
    }

    if (filters.min_price !== undefined) {
      conditions.push(`price >= $${paramCount++}`);
      values.push(filters.min_price);
    }

    if (filters.max_price !== undefined) {
      conditions.push(`price <= $${paramCount++}`);
      values.push(filters.max_price);
    }

    if (filters.is_available !== undefined) {
      conditions.push(`is_available = $${paramCount++}`);
      values.push(filters.is_available);
    }

    if (filters.is_featured !== undefined) {
      conditions.push(`is_featured = $${paramCount++}`);
      values.push(filters.is_featured);
    }

    if (filters.origin) {
      conditions.push(`origin = $${paramCount++}`);
      values.push(filters.origin);
    }

    if (filters.tags && filters.tags.length > 0) {
      conditions.push(`tags && $${paramCount++}`);
      values.push(filters.tags);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Get total count
    const countResult = await pool.query(
      `SELECT COUNT(*) FROM products ${whereClause}`,
      values
    );
    const total = parseInt(countResult.rows[0].count);

    // Get products
    const result = await pool.query(
      `SELECT * FROM products ${whereClause} ORDER BY created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`,
      [...values, limit, offset]
    );

    const products = result.rows.map((row) => this.formatProduct(row));

    const response = {
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };

    // Cache the result
    await cacheProductList(cacheKey, response);

    return {
      ...response,
      products: products.map((p) => this.translateProduct(p, language)),
    };
  }

  async updateProduct(productId: string, data: any) {
    // Validate price if provided
    if (data.price !== undefined && !validatePrice(data.price)) {
      throw new ValidationError('Price must be positive with max 2 decimal places');
    }

    // Build update query
    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    const allowedFields = [
      'name_en', 'name_sw', 'name_zh',
      'description_en', 'description_sw', 'description_zh',
      'category', 'subcategory', 'price', 'images',
      'stock_quantity', 'unit', 'weight', 'origin',
      'is_featured', 'is_available', 'tags', 'nutritional_info'
    ];

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        updates.push(`${field} = $${paramCount++}`);
        values.push(data[field]);
      }
    }

    if (updates.length === 0) {
      throw new ValidationError('No valid fields to update');
    }

    values.push(productId);

    const result = await pool.query(
      `UPDATE products SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Product');
    }

    const product = this.formatProduct(result.rows[0]);

    logger.info('Product updated', { productId: product.id });

    // Invalidate caches
    await invalidateProductCache(productId);
    await invalidateProductListCache('products:list:*');

    return product;
  }

  async deleteProduct(productId: string) {
    const result = await pool.query('DELETE FROM products WHERE id = $1 RETURNING id', [productId]);

    if (result.rows.length === 0) {
      throw new NotFoundError('Product');
    }

    logger.info('Product deleted', { productId });

    // Invalidate caches
    await invalidateProductCache(productId);
    await invalidateProductListCache('products:list:*');
  }

  async getFeaturedProducts(limit: number = 10, language: Language = Language.English) {
    const cacheKey = `products:featured:${limit}`;
    
    const cached = await getCachedProductList(cacheKey);
    if (cached) {
      return cached.map((p: any) => this.translateProduct(p, language));
    }

    const result = await pool.query(
      'SELECT * FROM products WHERE is_featured = true AND is_available = true ORDER BY sales_count DESC, created_at DESC LIMIT $1',
      [limit]
    );

    const products = result.rows.map((row) => this.formatProduct(row));

    await cacheProductList(cacheKey, products);

    return products.map((p) => this.translateProduct(p, language));
  }

  async updateStockQuantity(productId: string, quantity: number) {
    const result = await pool.query(
      'UPDATE products SET stock_quantity = $1, is_available = $2 WHERE id = $3 RETURNING *',
      [quantity, quantity > 0, productId]
    );

    if (result.rows.length === 0) {
      throw new NotFoundError('Product');
    }

    await invalidateProductCache(productId);
    await invalidateProductListCache('products:list:*');

    return this.formatProduct(result.rows[0]);
  }

  private formatProduct(row: any) {
    return {
      id: row.id,
      sku: row.sku,
      name: {
        en: row.name_en,
        sw: row.name_sw,
        zh: row.name_zh,
      },
      description: {
        en: row.description_en,
        sw: row.description_sw,
        zh: row.description_zh,
      },
      category: row.category,
      subcategory: row.subcategory,
      price: parseFloat(row.price),
      currency: row.currency,
      images: row.images,
      stock_quantity: row.stock_quantity,
      unit: row.unit,
      weight: row.weight ? parseFloat(row.weight) : null,
      origin: row.origin,
      is_featured: row.is_featured,
      is_available: row.is_available,
      tags: row.tags || [],
      nutritional_info: row.nutritional_info,
      sales_count: row.sales_count,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  private translateProduct(product: any, language: Language) {
    return {
      ...product,
      name: product.name[language] || product.name.en,
      description: product.description[language] || product.description.en,
    };
  }
}
