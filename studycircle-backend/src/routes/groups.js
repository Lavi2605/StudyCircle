import express from 'express';
import { authMiddleware } from '../middleware/auth.js'; // Must match exported name
import Group from '../models/Group.js';
import User from '../models/User.js';
import crypto from 'crypto';

const router = express.Router();

// Create group
router.post('/', authMiddleware, async (req, res) => {
  const { name, subject, description, isPrivate, tags, maxMembers } = req.body;
  if (!name || !subject) {
    return res.status(400).json({ message: 'Name & Subject are required' });
  }

  const inviteCode = crypto.randomBytes(3).toString('hex').toLowerCase();
  
  try {
    const group = await Group.create({
      name,
      subject,
      description: description || '',
      inviteCode,
      admin: req.user._id,
      members: [req.user._id],
      isPrivate: !!isPrivate,
      tags: Array.isArray(tags) ? tags : [],
      maxMembers: maxMembers || 50,
      joinRequests: []  // Initialize empty joinRequests array
    });

    await User.findByIdAndUpdate(req.user._id, { 
      $push: { 
        joinedGroups: group._id,
        adminGroups: group._id 
      } 
    });

    // Populate admin details when returning the created group
    const populatedGroup = await Group.findById(group._id)
      .populate('admin', 'name email')
      .populate('members', 'name email');

    res.status(201).json(populatedGroup);
  } catch (error) {
    console.error('Error creating group:', error);
    res.status(500).json({ message: 'Error creating group', error: error.message });
  }
});

// Join by code from body to match frontend usage (declare BEFORE param route)
router.post('/join/code', authMiddleware, async (req, res) => {
  const { code } = req.body;
  if (!code) return res.status(400).json({ message: 'Code required' });
  const normalized = String(code).trim().toLowerCase();
  const group = await Group.findOne({ inviteCode: normalized });
  if (!group) return res.status(404).json({ message: 'Group not found' });

  if (!group.members.some(m => m.equals(req.user._id))) {
    group.members.push(req.user._id);
    await group.save();
    await User.findByIdAndUpdate(req.user._id, { $addToSet: { joinedGroups: group._id } });
  }

  res.json(group);
});

// Join group with path param
router.post('/join/:inviteCode', authMiddleware, async (req, res) => {
  const { inviteCode } = req.params;
  const code = String(inviteCode).trim().toLowerCase();
  const group = await Group.findOne({ inviteCode: code });
  if (!group) return res.status(404).json({ message: 'Group not found' });

  if (!group.members.some(m => m.equals(req.user._id))) {
    group.members.push(req.user._id);
    await group.save();
    await User.findByIdAndUpdate(req.user._id, { $addToSet: { joinedGroups: group._id } });
  }

  res.json(group);
});

// List groups
router.get('/', authMiddleware, async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user._id })
      .populate('admin', 'name email')
      .populate('members', 'name email')
      .populate('joinRequests.user', 'name email');
    res.json(groups);
  } catch (error) {
    console.error('Error listing groups:', error);
    res.status(500).json({ message: 'Error listing groups', error: error.message });
  }
});

// Discover groups (not yet joined)
router.get('/discover/list', authMiddleware, async (req, res) => {
  try {
    const groups = await Group.find({ 
      members: { $ne: req.user._id }
    })
    .populate('joinRequests.user', 'name email')
    .select('name subject inviteCode createdAt tags isPrivate members joinRequests')
    .sort({ createdAt: -1 })
    .limit(20);
    res.json(groups);
  } catch (error) {
    console.error('Error in discover groups endpoint:', error);
    res.status(500).json({ message: 'Error discovering groups', error: error.message });
  }
});

// Get single group by id
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('admin', 'name email')
      .populate('members', 'name email')
      .populate('joinRequests.user', 'name email');
    
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    // Ensure requester is a member
    if (!group.members.some(m => m._id.equals(req.user._id))) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    res.json(group);
  } catch (error) {
    console.error('Error fetching group:', error);
    res.status(500).json({ message: 'Error fetching group', error: error.message });
  }
});

// Update group
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, isPrivate, maxMembers, tags } = req.body;
    
    const group = await Group.findById(id);
    
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }
    
    // Check if the requester is the admin
    if (!group.admin.equals(req.user._id)) {
      return res.status(403).json({ message: 'Only the group admin can update this group' });
    }
    
    // Update group fields
    if (name) group.name = name;
    if (description !== undefined) group.description = description;
    if (isPrivate !== undefined) group.isPrivate = isPrivate;
    if (maxMembers) group.maxMembers = maxMembers;
    if (tags) group.tags = Array.isArray(tags) ? tags : [];
    
    await group.save();
    
    // Populate the updated group
    const updatedGroup = await Group.findById(id)
      .populate('admin', 'name email')
      .populate('members', 'name email');
    
    res.json(updatedGroup);
  } catch (error) {
    console.error('Error updating group:', error);
    res.status(500).json({ message: 'Error updating group', error: error.message });
  }
});

// Delete group (admin only)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    // Check if the requester is the admin
    if (!group.admin.equals(req.user._id)) {
      return res.status(403).json({ message: 'Only the group admin can delete this group' });
    }

    // TODO: You might want to delete all associated tasks, resources, etc. here
    // Example:
    // await Task.deleteMany({ group: group._id });
    // await Resource.deleteMany({ group: group._id });

    // Remove group from all members' joinedGroups array
    await User.updateMany(
      { _id: { $in: group.members } },
      { $pull: { joinedGroups: group._id } }
    );

    // Delete the group
    await Group.findByIdAndDelete(group._id);

    res.json({ message: 'Group deleted successfully' });
  } catch (error) {
    console.error('Error deleting group:', error);
    res.status(500).json({ message: 'Error deleting group', error: error.message });
  }
});

// Request to join a group (for private groups)
router.post('/:id/request-join', authMiddleware, async (req, res) => {
  try {
    console.log('Received join request:', {
      groupId: req.params.id,
      userId: req.user._id,
      body: req.body
    });
    
    const { id } = req.params;
    const group = await Group.findById(id);
    console.log('Group found:', !!group);
    
    if (!group) {
      console.log('Group not found');
      return res.status(404).json({ message: 'Group not found' });
    }
    
    // Check if user is already a member
    if (group.members.some(member => member.equals(req.user._id))) {
      console.log('User is already a member');
      return res.status(400).json({ message: 'You are already a member of this group' });
    }
    
    // Check if there's already a pending request
    const existingRequest = group.joinRequests.find(
      req => req.user.equals(req.user._id) && req.status === 'pending'
    );
    
    if (existingRequest) {
      console.log('User already has a pending request');
      return res.status(400).json({ message: 'You already have a pending request to join this group' });
    }
    
    // Add join request
    group.joinRequests.push({
      user: req.user._id,
      status: 'pending'
    });
    
    await group.save();
    
    // Populate the user details for the response
    await group.populate('joinRequests.user', 'name email');
    
    res.status(201).json({ 
      message: 'Join request sent to the group admin',
      request: group.joinRequests.find(r => r.user._id.equals(req.user._id))
    });
    
  } catch (error) {
    console.error('Error requesting to join group:', error);
    res.status(500).json({ message: 'Error requesting to join group', error: error.message });
  }
});

// Get join requests for a group (admin only)
router.get('/:id/join-requests', authMiddleware, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('joinRequests.user', 'name email');
    
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }
    
    // Check if user is the admin
    if (!group.admin.equals(req.user._id)) {
      return res.status(403).json({ message: 'Only the group admin can view join requests' });
    }
    
    res.json(group.joinRequests);
  } catch (error) {
    console.error('Error fetching join requests:', error);
    res.status(500).json({ message: 'Error fetching join requests', error: error.message });
  }
});

// Approve/Reject join request (admin only)
router.put('/:groupId/join-requests/:requestId', authMiddleware, async (req, res) => {
  try {
    const { groupId, requestId } = req.params;
    const { action } = req.body; // 'approve' or 'reject'
    
    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ message: 'Invalid action. Must be either "approve" or "reject"' });
    }
    
    const group = await Group.findById(groupId);
    
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }
    
    // Check if user is the admin
    if (!group.admin.equals(req.user._id)) {
      return res.status(403).json({ message: 'Only the group admin can process join requests' });
    }
    
    const request = group.joinRequests.id(requestId);
    
    if (!request) {
      return res.status(404).json({ message: 'Join request not found' });
    }
    
    if (action === 'approve') {
      // Add user to members if not already a member
      if (!group.members.some(member => member.equals(request.user))) {
        group.members.push(request.user);
        
        // Add group to user's joinedGroups
        await User.findByIdAndUpdate(request.user, {
          $addToSet: { joinedGroups: group._id }
        });
      }
    }
    
    // Update request status
    request.status = action === 'approve' ? 'approved' : 'rejected';
    request.processedAt = new Date();
    
    await group.save();
    
    res.json({ 
      message: `Join request ${action}ed successfully`,
      request: request
    });
    
  } catch (error) {
    console.error('Error processing join request:', error);
    res.status(500).json({ message: 'Error processing join request', error: error.message });
  }
});

export default router;
