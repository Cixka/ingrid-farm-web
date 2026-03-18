import { createClient } from 'redis';
import { createLogger } from '@kenya-ecommerce/shared';

const logger = createLogger('products-redis');

export const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
});

redisClient.on('error', (err) => logger.error('Redis Client Error', err));

export async function initRedis() {
  try {
    await redisClient.connect();
    logger.info('Redis connected successfully');
  } catch (error) {
    logger.error('Redis connection failed', error as Error);
    throw error;
  }
}

// Product caching
const PRODUCT_CACHE_TTL = parseInt(process.env.PRODUCT_CACHE_TTL || '3600');

export async function cacheProduct(productId: string, product: any) {
  await redisClient.setEx(`product:${productId}`, PRODUCT_CACHE_TTL, JSON.stringify(product));
}

export async function getCachedProduct(productId: string) {
  const data = await redisClient.get(`product:${productId}`);
  return data ? JSON.parse(data) : null;
}

export async function invalidateProductCache(productId: string) {
  await redisClient.del(`product:${productId}`);
}

export async function cacheProductList(key: string, products: any[]) {
  await redisClient.setEx(key, PRODUCT_CACHE_TTL, JSON.stringify(products));
}

export async function getCachedProductList(key: string) {
  const data = await redisClient.get(key);
  return data ? JSON.parse(data) : null;
}

export async function invalidateProductListCache(pattern: string) {
  const keys = await redisClient.keys(pattern);
  if (keys.length > 0) {
    await redisClient.del(keys);
  }
}
