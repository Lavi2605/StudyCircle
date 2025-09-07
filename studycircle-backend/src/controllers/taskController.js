import Task from '../models/Task.js';

export const listTasks = async (req, res) => {
  const { groupId } = req.params;
  const tasks = await Task.find({ groupId }).sort({ order: 1, createdAt: 1 }).populate('assignedTo', 'name email');
  res.json(tasks);
};

export const createTask = async (req, res) => {
  const { groupId } = req.params;
  const { title, description, assignedTo, dueDate } = req.body;
  const existingCount = await Task.countDocuments({ groupId, status: 'todo' });
  const task = await Task.create({
    groupId,
    title,
    description,
    status: 'todo',
    assignedTo,
    dueDate,
    createdBy: req.user._id,
    order: existingCount
  });
  const populated = await task.populate('assignedTo', 'name email');
  res.json(populated);
};

export const updateTask = async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const task = await Task.findByIdAndUpdate(id, updates, { new: true }).populate('assignedTo', 'name email');
  res.json(task);
};

export const removeTask = async (req, res) => {
  const { id } = req.params;
  await Task.findByIdAndDelete(id);
  res.json({ ok: true });
};

export const reorderTasks = async (req, res) => {
  const { groupId } = req.params;
  const { columns } = req.body; // { todo: [taskIds], inprogress: [], done: [] }
  const bulk = [];
  Object.entries(columns).forEach(([status, ids]) => {
    ids.forEach((taskId, idx) => {
      bulk.push({
        updateOne: {
          filter: { _id: taskId, groupId },
          update: { $set: { status: status, order: idx } }
        }
      });
    });
  });
  if (bulk.length) await Task.bulkWrite(bulk);
  const tasks = await Task.find({ groupId }).sort({ order: 1, createdAt: 1 }).populate('assignedTo', 'name email');
  res.json(tasks);
};
