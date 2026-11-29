import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { AppError } from '../common/utils/app-error.js';
import { asyncHandler } from '../common/utils/async-handler.js';
import { User } from '../modules/user/user.model.js';
import { isTokenRevoked } from '../services/revocation.store.js';

export const authenticate = asyncHandler(async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new AppError(401, 'Bearer access token is required');

  const payload = jwt.verify(token, config.accessSecret, { algorithms: ['HS256'] });
  if (await isTokenRevoked(payload.jti)) throw new AppError(401, 'This session has been logged out');

  const user = await User.findById(payload.sub).select('+password +refreshTokenHashes');
  if (!user || user.deletedAt || user.isFrozen) throw new AppError(401, 'Account is unavailable');
  req.user = user;
  req.tokenPayload = payload;
  next();
});

export const optionalAuthentication = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) return next();
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) throw new AppError(401, 'Invalid authorization header');
  const payload = jwt.verify(token, config.accessSecret, { algorithms: ['HS256'] });
  if (await isTokenRevoked(payload.jti)) throw new AppError(401, 'This session has been logged out');
  const user = await User.findById(payload.sub);
  if (!user || user.deletedAt || user.isFrozen) throw new AppError(401, 'Account is unavailable');
  req.user = user;
  req.tokenPayload = payload;
  next();
});
