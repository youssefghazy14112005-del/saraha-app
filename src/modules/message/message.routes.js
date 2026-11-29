import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as controller from './message.controller.js';
import { authenticate, optionalAuthentication } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { uploadMessageFiles } from '../../middleware/upload.middleware.js';
import { createMessageSchema, createMessageWithReceiverSchema, listMessagesSchema, updateMessageSchema } from './message.validation.js';

const router = Router();
const sendLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false });
router.post('/', sendLimiter, optionalAuthentication, uploadMessageFiles, validate(createMessageWithReceiverSchema), controller.create);
router.post('/to/:username', sendLimiter, optionalAuthentication, uploadMessageFiles, validate(createMessageSchema), controller.create);
router.get('/', authenticate, validate(listMessagesSchema, 'query'), controller.list);
router.get('/inbox', authenticate, controller.inbox);
router.get('/:id', authenticate, controller.getOne);
router.patch('/:id', authenticate, validate(updateMessageSchema), controller.update);
router.delete('/:id', authenticate, controller.remove);
export default router;
