// backend/src/services/redis.ts
import Redis from 'redis';

export let redis: Redis.RedisClientType | null = null;

export async function initializeRedis() {
  if (!process.env.REDIS_URL) {
    console.log('Redis URL not provided, skipping Redis initialization');
    return;
  }

  try {
    redis = Redis.createClient({
      url: process.env.REDIS_URL
    });

    redis.on('error', (err) => console.error('Redis error:', err));
    redis.on('connect', () => console.log('Redis connected'));

    await redis.connect();
  } catch (error) {
    console.error('Redis initialization failed:', error);
    // Don't throw error, Redis is optional
  }
}