import express from 'express';
import { authMiddleware } from '../middleware/auth.js'; // use correct export
import Message from '../models/Message.js';

const router = express.Router();

// Get messages of a group
// alias to match frontend usage /messages/group/:id
router.get('/group/:groupId', authMiddleware, async (req, res) => {
  const { groupId } = req.params;
  const messages = await Message.find({ groupId }).populate('sender', 'name email').sort({ createdAt: 1 });
  res.json(messages);
});

router.get('/:groupId', authMiddleware, async (req, res) => {
  const { groupId } = req.params;
  const messages = await Message.find({ groupId }).populate('sender', 'name email').sort({ createdAt: 1 });
  res.json(messages);
});

// Send a message (optional backend route, sockets handle most)
router.post('/:groupId', authMiddleware, async (req, res) => {
  const { groupId } = req.params;
  const { content } = req.body;
  if (!content) return res.status(400).json({ message: 'Message content required' });

  const message = await Message.create({
    groupId,
    sender: req.user._id,
    content
  });

  const populated = await message.populate('sender', 'name email');
  res.json(populated);
});

export default router;
