import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import Task from '../models/Task.js';
import Group from '../models/Group.js';

const router = express.Router();

// Create a task (frontend uses /tasks/group/:groupId)
router.post('/group/:groupId', authMiddleware, async (req, res) => {
  const { groupId } = req.params;
  const { title, description, assignedTo } = req.body;

  if (!title) return res.status(400).json({ message: 'Title required' });

  const group = await Group.findById(groupId);
  if (!group) return res.status(404).json({ message: 'Group not found' });

  const task = await Task.create({
    groupId,
    title,
    description,
    assignedTo,
    status: 'todo',
    createdBy: req.user._id
  });

  group.tasks.push(task._id);
  await group.save();

  res.json(task);
});

// Get all tasks of a group (frontend uses /tasks/group/:groupId)
router.get('/group/:groupId', authMiddleware, async (req, res) => {
  const { groupId } = req.params;
  const tasks = await Task.find({ groupId }).populate('assignedTo', 'name email').sort({ createdAt: -1 });
  res.json(tasks);
});

// Update task (status or description)
router.put('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { description, status, assignedTo } = req.body;

  const task = await Task.findById(id);
  if (!task) return res.status(404).json({ message: 'Task not found' });

  if (description !== undefined) task.description = description;
  if (status !== undefined) task.status = status;
  if (assignedTo !== undefined) task.assignedTo = assignedTo;

  await task.save();
  res.json(task);
});

// Reorder tasks across columns for a group
router.put('/group/:groupId/reorder', authMiddleware, async (req, res) => {
  const { groupId } = req.params;
  const { columns } = req.body; // { todo:[], inprogress:[], done:[] }
  if (!columns) return res.status(400).json({ message: 'columns required' });

  const updates = [];
  const applyColumn = (ids, status) => {
    ids.forEach((taskId, index) => {
      updates.push(
        Task.findOneAndUpdate(
          { _id: taskId, groupId },
          { $set: { status, order: index } },
          { new: true }
        )
      );
    });
  };

  applyColumn(columns.todo || [], 'todo');
  applyColumn(columns.inprogress || [], 'inprogress');
  applyColumn(columns.done || [], 'done');

  const results = await Promise.all(updates);
  const tasks = await Task.find({ groupId }).sort({ order: 1, createdAt: -1 });
  res.json(tasks);
});

// Delete task
router.delete('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  const task = await Task.findById(id);
  if (!task) return res.status(404).json({ message: 'Task not found' });

  await Task.findByIdAndDelete(id);
  // Remove from group's tasks array
  await Group.findByIdAndUpdate(task.groupId, { $pull: { tasks: id } });

  res.json({ ok: true });
});

export default router;
