import * as authService from './auth.service.js';
import { asyncHandler } from '../../common/utils/async-handler.js';

export const signUp = asyncHandler(async (req, res) => res.status(201).json({ success: true, ...(await authService.signUp(req.body)) }));
export const verifyEmail = asyncHandler(async (req, res) => res.json({ success: true, ...(await authService.verifyEmail(req.validatedQuery?.token || req.body.token)) }));
export const resendVerification = asyncHandler(async (req, res) => res.json({ success: true, ...(await authService.resendVerification(req.body.email)) }));
export const login = asyncHandler(async (req, res) => res.json({ success: true, ...(await authService.login(req.body)) }));
export const googleLogin = asyncHandler(async (req, res) => res.json({ success: true, ...(await authService.loginWithGoogle(req.body.idToken)) }));
export const refresh = asyncHandler(async (req, res) => res.json({ success: true, ...(await authService.refreshSession(req.body.refreshToken)) }));
export const logout = asyncHandler(async (req, res) => res.json({ success: true, ...(await authService.logout(req.user, req.tokenPayload, req.body.refreshToken)) }));
export const logoutAll = asyncHandler(async (req, res) => res.json({ success: true, ...(await authService.logoutAll(req.user, req.tokenPayload)) }));
export const forgotPassword = asyncHandler(async (req, res) => res.json({ success: true, ...(await authService.forgotPassword(req.body.email)) }));
export const resetPassword = asyncHandler(async (req, res) => res.json({ success: true, ...(await authService.resetPassword(req.body)) }));
export const changePassword = asyncHandler(async (req, res) => res.json({ success: true, ...(await authService.changePassword(req.user, req.body)) }));
