import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as controller from './auth.controller.js';
import { validate } from '../../middleware/validate.middleware.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { signUpSchema, loginSchema, googleLoginSchema, tokenSchema, refreshSchema, forgotPasswordSchema, resetPasswordSchema } from './auth.validation.js';
import Joi from 'joi';

const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false });

router.post('/signup', authLimiter, validate(signUpSchema), controller.signUp);
router.get('/verify-email', validate(tokenSchema, 'query'), controller.verifyEmail);
router.post('/verify-email', validate(tokenSchema, 'query'), controller.verifyEmail);
router.post('/resend-verification', authLimiter, validate(forgotPasswordSchema), controller.resendVerification);
router.post('/login', authLimiter, validate(loginSchema), controller.login);
router.post('/google', authLimiter, validate(googleLoginSchema), controller.googleLogin);
router.post('/refresh', validate(refreshSchema), controller.refresh);
router.post('/logout', authenticate, validate(Joi.object({ refreshToken: Joi.string().allow('').optional() })), controller.logout);
router.post('/logout-all', authenticate, controller.logoutAll);
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), controller.forgotPassword);
router.post('/reset-password', validate(resetPasswordSchema), controller.resetPassword);
router.patch('/change-password', authenticate, validate(Joi.object({ currentPassword: Joi.string().required(), password: Joi.string().min(8).max(128).required() })), controller.changePassword);

export default router;
