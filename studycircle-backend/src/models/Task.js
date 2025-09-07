import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', index: true, required: true },
  title: { type: String, required: true },
  description: { type: String },
  status: { type: String, enum: ['todo','inprogress','done'], default: 'todo', index: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  dueDate: { type: Date },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  order: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('Task', taskSchema);
