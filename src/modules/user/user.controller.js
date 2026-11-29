import * as userService from './user.service.js';
import { asyncHandler } from '../../common/utils/async-handler.js';

export const getMe = asyncHandler(async (req, res) => res.json({ success: true, data: req.user.toSafeJSON() }));
export const getProfile = asyncHandler(async (req, res) => res.json({ success: true, data: await userService.getPublicProfile(req.params.username) }));
export const updateProfile = asyncHandler(async (req, res) => res.json({ success: true, data: await userService.updateProfile(req.user, req.body, req.files) }));
export const freeze = asyncHandler(async (req, res) => res.json({ success: true, ...(await userService.freezeAccount(req.user, req.body.frozen)) }));
export const removeAccount = asyncHandler(async (req, res) => res.json({ success: true, ...(await userService.deleteAccount(req.user)) }));
