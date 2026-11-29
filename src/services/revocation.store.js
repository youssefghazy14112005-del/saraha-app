import Redis from 'ioredis';
import { config } from '../config.js';

const revokedInMemory = new Map();
let redis;
if (config.redisUrl) {
  redis = new Redis(config.redisUrl, { lazyConnect: true, maxRetriesPerRequest: 1 });
  redis.on('error', (error) => console.error('Redis error:', error.message));
}

export async function revokeToken(jti, expiresAt) {
  if (!jti) return;
  const ttl = Math.max(1, Math.floor((expiresAt * 1000 - Date.now()) / 1000));
  if (redis) {
    if (redis.status === 'wait') await redis.connect();
    await redis.set(`revoked:${jti}`, '1', 'EX', ttl);
    return;
  }
  revokedInMemory.set(jti, Date.now() + ttl * 1000);
}

export async function isTokenRevoked(jti) {
  if (!jti) return false;
  if (redis) {
    if (redis.status === 'wait') await redis.connect();
    return Boolean(await redis.exists(`revoked:${jti}`));
  }
  const expiry = revokedInMemory.get(jti);
  if (!expiry) return false;
  if (expiry <= Date.now()) {
    revokedInMemory.delete(jti);
    return false;
  }
  return true;
}
