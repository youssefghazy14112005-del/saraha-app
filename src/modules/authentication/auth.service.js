import bcrypt from 'bcryptjs';
import { User } from '../user/user.model.js';
import { AppError } from '../../common/utils/app-error.js';
import { createOpaqueToken, hashToken } from '../../common/utils/crypto.js';
import { config } from '../../config.js';
import { sendAppEmail } from '../../services/mailer.js';
import { createAccessToken, createRefreshToken, verifyRefreshToken } from '../../services/token.service.js';
import { revokeToken } from '../../services/revocation.store.js';
import { OAuth2Client } from 'google-auth-library';

const googleClient = new OAuth2Client();

const publicUser = (user) => user.toSafeJSON();

async function sendVerificationEmail(user, rawToken) {
  const link = `${config.appBaseUrl}/api/v1/auth/verify-email?token=${rawToken}`;
  await sendAppEmail({
    to: user.email,
    subject: 'Verify your Sarah App account',
    text: `Welcome to Sarah App. Verify your email using this link: ${link}`,
    html: `<p>Welcome to Sarah App.</p><p><a href="${link}">Verify your email</a></p>`
  });
}

function issueSession(user) {
  const access = createAccessToken(user._id);
  const refreshToken = createRefreshToken(user._id);
  return { accessToken: access.token, refreshToken, accessExpiresAt: access.expiresAt };
}

export async function signUp(input) {
  const email = input.email.toLowerCase();
  const username = input.username.toLowerCase();
  if (await User.exists({ $or: [{ email }, { username }] })) throw new AppError(409, 'Email or username is already registered');
  const rawToken = createOpaqueToken();
  const user = await User.create({
    ...input, email, username,
    verificationTokenHash: hashToken(rawToken),
    verificationExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
  });
  await sendVerificationEmail(user, rawToken);
  return { user: publicUser(user), message: 'Account created. Verify your email before logging in.' };
}

export async function verifyEmail(rawToken) {
  const user = await User.findOne({
    verificationTokenHash: hashToken(rawToken),
    verificationExpiresAt: { $gt: new Date() },
    deletedAt: null
  }).select('+verificationTokenHash +verificationExpiresAt');
  if (!user) throw new AppError(400, 'Verification link is invalid or expired');
  user.confirmEmail = new Date();
  user.verificationTokenHash = undefined;
  user.verificationExpiresAt = undefined;
  await user.save();
  return { user: publicUser(user), message: 'Email verified successfully' };
}

export async function resendVerification(email) {
  const user = await User.findOne({ email: email.toLowerCase(), deletedAt: null }).select('+verificationTokenHash +verificationExpiresAt');
  if (!user || user.confirmEmail) return { message: 'If the account needs verification, a new email has been sent.' };
  const rawToken = createOpaqueToken();
  user.verificationTokenHash = hashToken(rawToken);
  user.verificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();
  await sendVerificationEmail(user, rawToken);
  return { message: 'If the account needs verification, a new email has been sent.' };
}

export async function login({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase(), deletedAt: null }).select('+password +refreshTokenHashes');
  if (!user || !(await user.comparePassword(password))) throw new AppError(401, 'Email or password is incorrect');
  if (!user.confirmEmail) throw new AppError(403, 'Verify your email before logging in');
  if (user.isFrozen) throw new AppError(403, 'This account is frozen');
  const session = issueSession(user);
  user.refreshTokenHashes.push(hashToken(session.refreshToken));
  await user.save();
  return { user: publicUser(user), ...session };
}

export async function loginWithGoogle(idToken) {
  if (!config.googleClientId) throw new AppError(503, 'Google sign-in is not configured on this server');
  const ticket = await googleClient.verifyIdToken({ idToken, audience: config.googleClientId });
  const profile = ticket.getPayload();
  if (!profile?.email || !profile.email_verified) throw new AppError(401, 'Google account email is not verified');
  const email = profile.email.toLowerCase();
  let user = await User.findOne({ email, deletedAt: null }).select('+refreshTokenHashes');
  if (!user) {
    const base = (profile.given_name || email.split('@')[0]).toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 22) || 'user';
    let username = base;
    while (await User.exists({ username })) username = `${base.slice(0, 18)}${createOpaqueToken().slice(0, 6)}`;
    user = await User.create({
      firstName: profile.given_name,
      lastName: profile.family_name,
      username,
      email,
      password: createOpaqueToken(),
      confirmEmail: new Date(),
      provider: 1,
      providerAccountId: profile.sub,
      image: profile.picture || null
    });
    user = await User.findById(user._id).select('+refreshTokenHashes');
  } else if (user.isFrozen) {
    throw new AppError(403, 'This account is frozen');
  }
  const session = issueSession(user);
  user.refreshTokenHashes.push(hashToken(session.refreshToken));
  await user.save();
  return { user: publicUser(user), ...session };
}

export async function refreshSession(rawRefreshToken) {
  const payload = verifyRefreshToken(rawRefreshToken);
  if (payload.type !== 'refresh') throw new AppError(401, 'Invalid refresh token');
  const user = await User.findOne({ _id: payload.sub, deletedAt: null }).select('+refreshTokenHashes');
  const tokenHash = hashToken(rawRefreshToken);
  if (!user || user.isFrozen || !user.refreshTokenHashes.includes(tokenHash)) throw new AppError(401, 'Refresh token is no longer valid');
  user.refreshTokenHashes = user.refreshTokenHashes.filter((item) => item !== tokenHash);
  const session = issueSession(user);
  user.refreshTokenHashes.push(hashToken(session.refreshToken));
  await user.save();
  return { user: publicUser(user), ...session };
}

export async function logout(user, accessPayload, rawRefreshToken) {
  if (accessPayload?.jti) await revokeToken(accessPayload.jti, accessPayload.exp);
  if (rawRefreshToken) {
    const tokenHash = hashToken(rawRefreshToken);
    user.refreshTokenHashes = user.refreshTokenHashes.filter((item) => item !== tokenHash);
    await user.save();
  }
  return { message: 'Logged out successfully' };
}

export async function logoutAll(user, accessPayload) {
  if (accessPayload?.jti) await revokeToken(accessPayload.jti, accessPayload.exp);
  user.refreshTokenHashes = [];
  await user.save();
  return { message: 'All sessions have been logged out' };
}

export async function forgotPassword(email) {
  const user = await User.findOne({ email: email.toLowerCase(), deletedAt: null }).select('+resetTokenHash +resetExpiresAt');
  if (!user) return { message: 'If that email is registered, a reset link has been sent.' };
  const rawToken = createOpaqueToken();
  user.resetTokenHash = hashToken(rawToken);
  user.resetExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();
  const link = `${config.appBaseUrl}/reset-password?token=${rawToken}`;
  await sendAppEmail({ to: user.email, subject: 'Reset your Sarah App password', text: `Reset your password: ${link}`, html: `<p><a href="${link}">Reset password</a></p>` });
  return { message: 'If that email is registered, a reset link has been sent.' };
}

export async function resetPassword({ token, password }) {
  const user = await User.findOne({ resetTokenHash: hashToken(token), resetExpiresAt: { $gt: new Date() }, deletedAt: null })
    .select('+password +resetTokenHash +resetExpiresAt +refreshTokenHashes');
  if (!user) throw new AppError(400, 'Password reset link is invalid or expired');
  user.password = password;
  user.resetTokenHash = undefined;
  user.resetExpiresAt = undefined;
  user.refreshTokenHashes = [];
  await user.save();
  return { message: 'Password changed. Please log in again.' };
}

export async function changePassword(user, { currentPassword, password }) {
  const currentUser = await User.findById(user._id).select('+password +refreshTokenHashes');
  if (!(await currentUser.comparePassword(currentPassword))) throw new AppError(400, 'Current password is incorrect');
  currentUser.password = password;
  currentUser.refreshTokenHashes = [];
  await currentUser.save();
  return { message: 'Password changed. Please log in again.' };
}
