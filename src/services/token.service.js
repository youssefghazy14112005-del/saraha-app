import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { config } from '../config.js';

export function createAccessToken(userId) {
  const jti = randomUUID();
  const token = jwt.sign({ sub: String(userId), type: 'access' }, config.accessSecret, {
    algorithm: 'HS256', expiresIn: config.accessTtl, jwtid: jti
  });
  const payload = jwt.decode(token);
  return { token, jti, expiresAt: payload.exp };
}

export function createRefreshToken(userId) {
  return jwt.sign({ sub: String(userId), type: 'refresh' }, config.refreshSecret, {
    algorithm: 'HS256', expiresIn: config.refreshTtl, jwtid: randomUUID()
  });
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, config.refreshSecret, { algorithms: ['HS256'] });
}
