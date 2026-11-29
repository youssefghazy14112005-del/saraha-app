import Joi from 'joi';
export const createMessageSchema = Joi.object({ content: Joi.string().trim().min(1).max(5000).required() });
export const updateMessageSchema = Joi.object({ content: Joi.string().trim().min(1).max(5000).required() });
export const createMessageWithReceiverSchema = Joi.object({
  receiverId: Joi.string().hex().length(24).required(),
  content: Joi.string().trim().min(1).max(5000).required()
});
export const listMessagesSchema = Joi.object({
  type: Joi.string().valid('0', '1', '2').default('0'),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(20)
});
