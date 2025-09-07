import Group from '../models/Group.js';
import User from '../models/User.js';
import { generateInviteCode } from '../utils/inviteCode.js';

export const createGroup = async (req, res) => {
  const { name, subject } = req.body;
  if (!name) return res.status(400).json({ message: 'Name required' });
  const inviteCode = generateInviteCode();
  const group = await Group.create({
    name,
    subject,
    owner: req.user._id,
    members: [req.user._id],
    inviteCode
  });
  await User.findByIdAndUpdate(req.user._id, { $addToSet: { joinedGroups: group._id } });
  res.json(group);
};

export const myGroups = async (req, res) => {
  const groups = await Group.find({ members: req.user._id }).sort({ updatedAt: -1 });
  res.json(groups);
};

export const searchGroups = async (req, res) => {
  const q = req.query.q || '';
  const groups = await Group.find({ name: { $regex: q, $options: 'i' } }).limit(20);
  res.json(groups);
};

export const getGroup = async (req, res) => {
  const group = await Group.findById(req.params.id).populate('owner', 'name email').populate('members', 'name email');
  if (!group) return res.status(404).json({ message: 'Group not found' });
  res.json(group);
};

export const joinByCode = async (req, res) => {
  const { code } = req.body;
  const group = await Group.findOne({ inviteCode: code });
  if (!group) return res.status(404).json({ message: 'Invalid code' });
  const already = group.members.some(m => String(m) === String(req.user._id));
  if (!already) {
    group.members.push(req.user._id);
    await group.save();
    await User.findByIdAndUpdate(req.user._id, { $addToSet: { joinedGroups: group._id } });
  }
  res.json(group);
};
