import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import dotenv from 'dotenv';
dotenv.config();
import { authMiddleware } from '../middleware/auth.js';
import bcrypt from 'bcryptjs';

const router = express.Router();

// Signup
router.post('/signup', async (req, res) => {
  const { name, email, password, age, city, sex, mobile, bio } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' });

  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ message: 'Email already registered' });

  const user = await User.create({ name, email, password, age, city, sex, mobile, bio });
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

  res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
});

// Alias for frontend expecting /register
router.post('/register', async (req, res) => {
  const { name, email, password, age, city, sex, mobile, bio } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' });

  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ message: 'Email already registered' });

  const user = await User.create({ name, email, password, age, city, sex, mobile, bio });
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

  res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email & Password required' });

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: 'Invalid credentials' });

  const isMatch = await user.comparePassword(password);
  if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
});

// Current user
router.get('/me', authMiddleware, async (req, res) => {
  res.json({ user: req.user });
});

// Update profile (non-password fields)
router.put('/me', authMiddleware, async (req, res) => {
  const { name, age, city, sex, mobile, bio } = req.body;
  if (sex && !['male','female','other'].includes(sex)) return res.status(400).json({ message: 'Invalid sex' });
  const updates = { name, age, city, sex, mobile, bio };
  Object.keys(updates).forEach(k => updates[k] === undefined && delete updates[k]);
  const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true }).select('-password');
  res.json({ user });
});

// Change password
router.put('/me/password', authMiddleware, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) return res.status(400).json({ message: 'Missing fields' });
  const user = await User.findById(req.user._id);
  const ok = await user.comparePassword(currentPassword);
  if (!ok) return res.status(400).json({ message: 'Current password incorrect' });
  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  res.json({ ok: true });
});

export default router;
