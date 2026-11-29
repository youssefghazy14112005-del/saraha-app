import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  content: { type: String, required: true, trim: true, maxlength: 5000 },
  attachments: { type: [String], default: [] },
  receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  isAnonymous: { type: Boolean, default: true },
  deletedAt: { type: Date, default: null }
}, { timestamps: true, strict: true });

messageSchema.index({ receiverId: 1, createdAt: -1 });
export const Message = mongoose.model('Message', messageSchema);
