import { createClient } from 'redis';
import { createLogger } from '@kenya-ecommerce/shared';

const logger = createLogger('cart-redis');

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

const CART_TTL = 86400; // 24 hours

export async function getCart(userId: string) {
  const data = await redisClient.get(`cart:${userId}`);
  return data ? JSON.parse(data) : null;
}

export async function setCart(userId: string, cart: any) {
  await redisClient.setEx(`cart:${userId}`, CART_TTL, JSON.stringify(cart));
}

export async function deleteCart(userId: string) {
  await redisClient.del(`cart:${userId}`);
}
