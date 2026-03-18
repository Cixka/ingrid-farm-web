import { createClient } from 'redis';
import { createLogger } from '@kenya-ecommerce/shared';

const logger = createLogger('auth-redis');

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

// Session management
export async function setSession(userId: string, sessionData: any, ttl = 604800) {
  // 7 days default
  await redisClient.setEx(`session:${userId}`, ttl, JSON.stringify(sessionData));
}

export async function getSession(userId: string) {
  const data = await redisClient.get(`session:${userId}`);
  return data ? JSON.parse(data) : null;
}

export async function deleteSession(userId: string) {
  await redisClient.del(`session:${userId}`);
}

// OTP management
export async function setOTP(phone: string, otp: string, ttl = 300) {
  // 5 minutes default
  await redisClient.setEx(`otp:${phone}`, ttl, otp);
}

export async function getOTP(phone: string) {
  return await redisClient.get(`otp:${phone}`);
}

export async function deleteOTP(phone: string) {
  await redisClient.del(`otp:${phone}`);
}
