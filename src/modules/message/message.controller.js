import * as messageService from './message.service.js';
import { asyncHandler } from '../../common/utils/async-handler.js';

export const create = asyncHandler(async (req, res) => {
  const attachments = (req.files || []).map((file) => `/uploads/${file.filename}`);
  const data = await messageService.createMessage({
    receiverId: req.body.receiverId, username: req.params.username,
    content: req.body.content, attachments, sender: req.user
  });
  res.status(201).json({ success: true, data });
});
export const inbox = asyncHandler(async (req, res) => res.json({ success: true, data: await messageService.listInbox(req.user, req.validatedQuery || req.query) }));
export const list = asyncHandler(async (req, res) => res.json({ success: true, data: await messageService.listMessages(req.user, req.validatedQuery || req.query) }));
export const getOne = asyncHandler(async (req, res) => res.json({ success: true, data: await messageService.getMessage(req.params.id, req.user) }));
export const update = asyncHandler(async (req, res) => res.json({ success: true, data: await messageService.updateMessage(req.params.id, req.user, req.body.content) }));
export const remove = asyncHandler(async (req, res) => res.json({ success: true, ...(await messageService.deleteMessage(req.params.id, req.user)) }));
