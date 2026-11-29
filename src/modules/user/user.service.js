import { User } from './user.model.js';
import { AppError } from '../../common/utils/app-error.js';

export async function getPublicProfile(username) {
  const user = await User.findOne({ username: username.toLowerCase(), deletedAt: null, isFrozen: false })
    .select('firstName lastName username gender DOB image coverImage createdAt');
  if (!user) throw new AppError(404, 'Profile not found');
  return user;
}

export async function updateProfile(user, input, files = {}) {
  const updates = { ...input };
  if (files.image?.[0]) updates.image = `/uploads/${files.image[0].filename}`;
  if (files.coverImage?.length) updates.coverImage = files.coverImage.map((file) => `/uploads/${file.filename}`);
  const updated = await User.findByIdAndUpdate(user._id, { $set: updates }, { new: true, runValidators: true });
  return updated.toSafeJSON();
}

export async function freezeAccount(user, frozen) {
  user.isFrozen = frozen;
  user.frozenAt = frozen ? new Date() : null;
  if (frozen) user.refreshTokenHashes = [];
  await user.save();
  return { message: frozen ? 'Account frozen' : 'Account reactivated', user: user.toSafeJSON() };
}

export async function deleteAccount(user) {
  user.deletedAt = new Date();
  user.isFrozen = true;
  user.refreshTokenHashes = [];
  await user.save();
  return { message: 'Account deactivated' };
}
