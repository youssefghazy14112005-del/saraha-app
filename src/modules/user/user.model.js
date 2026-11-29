import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { genderValues } from '../../common/enums/gender.enum.js';

const userSchema = new mongoose.Schema({
  firstName: { type: String, trim: true, maxlength: 50 },
  lastName: { type: String, trim: true, maxlength: 50 },
  username: {
    type: String, required: true, trim: true, minlength: 3, maxlength: 30,
    unique: true, lowercase: true, match: /^[a-z0-9_.-]+$/
  },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  password: { type: String, required: true, minlength: 8, maxlength: 128, select: false },
  gender: { type: String, enum: genderValues, default: 'other' },
  role: { type: Number, default: 0, min: 0, max: 10 },
  provider: { type: Number, default: 0, min: 0, max: 10 },
  providerAccountId: { type: String, select: false },
  phone: { type: String, trim: true, maxlength: 25 },
  DOB: { type: Date },
  confirmEmail: { type: Date, default: null },
  image: { type: String, default: null },
  coverImage: { type: [String], default: [] },
  deletedAt: { type: Date, default: null },
  isFrozen: { type: Boolean, default: false },
  frozenAt: { type: Date, default: null },
  verificationTokenHash: { type: String, select: false },
  verificationExpiresAt: { type: Date, select: false },
  resetTokenHash: { type: String, select: false },
  resetExpiresAt: { type: Date, select: false },
  refreshTokenHashes: { type: [String], default: [], select: false }
}, {
  timestamps: true,
  strict: true,
  toObject: { virtuals: true },
  toJSON: { virtuals: true }
});

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toSafeJSON = function toSafeJSON() {
  const value = this.toObject();
  for (const key of ['password', 'verificationTokenHash', 'verificationExpiresAt', 'resetTokenHash', 'resetExpiresAt', 'refreshTokenHashes', '__v']) {
    delete value[key];
  }
  return value;
};

export const User = mongoose.model('User', userSchema);
