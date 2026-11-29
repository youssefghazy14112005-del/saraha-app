import { Router } from 'express';
import * as controller from './user.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { uploadImages } from '../../middleware/upload.middleware.js';
import { freezeSchema, updateProfileSchema } from './user.validation.js';

const router = Router();
router.get('/me', authenticate, controller.getMe);
router.patch('/me/profile', authenticate, uploadImages, validate(updateProfileSchema), controller.updateProfile);
router.patch('/me/freeze', authenticate, validate(freezeSchema), controller.freeze);
router.delete('/me', authenticate, controller.removeAccount);
router.get('/:username', controller.getProfile);
export default router;
