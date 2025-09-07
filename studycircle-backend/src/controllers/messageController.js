import Message from '../models/Message.js';

export const listMessages = async (req, res) => {
  const { groupId } = req.params;
  const limit = Number(req.query.limit || 50);
  const msgs = await Message.find({ groupId }).sort({ createdAt: -1 }).limit(limit).populate('sender','name email');
  res.json(msgs.reverse());
};
