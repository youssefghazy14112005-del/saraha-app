import mongoose from 'mongoose';
import { Message } from './message.model.js';
import { User } from '../user/user.model.js';
import { AppError } from '../../common/utils/app-error.js';
import { getPagination } from '../../common/utils/pagination.js';
import { createOne, findById } from '../../common/repository/base.repository.js';

export async function createMessage({ receiverId, username, content, attachments = [], sender }) {
  const receiver = receiverId
    ? await findById({ model: User, id: receiverId })
    : await User.findOne({ username: username.toLowerCase(), deletedAt: null, isFrozen: false }).select('_id');
  if (!receiver) throw new AppError(404, 'Recipient not found');
  if (receiver.deletedAt || receiver.isFrozen) throw new AppError(404, 'Recipient not found');
  if (sender && String(sender._id) === String(receiver._id)) throw new AppError(400, 'You cannot send a message to yourself');
  const message = await createOne({ model: Message, data: {
    content, attachments, receiverId: receiver._id,
    senderId: sender?._id || null, isAnonymous: !sender
  } });
  return message;
}

export async function listMessages(user, query) {
  const { page, limit, skip } = getPagination(query);
  const type = query.type || '0';
  let directionFilter;
  if (type === '0') directionFilter = { receiverId: user._id };
  else if (type === '1') directionFilter = { senderId: user._id };
  else directionFilter = { $or: [{ receiverId: user._id }, { senderId: user._id }] };
  const filter = { ...directionFilter, deletedAt: null };
  const [items, total] = await Promise.all([
    Message.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit)
      .populate('senderId', 'username image'),
    Message.countDocuments(filter)
  ]);
  return { items, page, limit, total, pages: Math.ceil(total / limit) };
}

export const listInbox = (user, query) => listMessages(user, { ...query, type: '0' });

async function findOwnedMessage(id, user) {
  if (!mongoose.isValidObjectId(id)) throw new AppError(400, 'Invalid message id');
  const message = await Message.findOne({ _id: id, receiverId: user._id, deletedAt: null });
  if (!message) throw new AppError(404, 'Message not found');
  return message;
}

export async function getMessage(id, user) { return findOwnedMessage(id, user); }

export async function updateMessage(id, user, content) {
  const message = await findOwnedMessage(id, user);
  message.content = content;
  await message.save();
  return message;
}

export async function deleteMessage(id, user) {
  const message = await findOwnedMessage(id, user);
  message.deletedAt = new Date();
  await message.save();
  return { message: 'Message deleted' };
}
