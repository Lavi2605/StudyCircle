import mongoose from 'mongoose';

const groupSchema = new mongoose.Schema({
  name: { type: String, required: true },
  subject: { type: String, required: true },
  description: { type: String, default: '' },
  inviteCode: { type: String, unique: true },
  admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  joinRequests: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    requestedAt: { type: Date, default: Date.now }
  }],
  tasks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Task' }],
  resources: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Resource' }],
  isPrivate: { type: Boolean, default: false },
  tags: [{ type: String }],
  maxMembers: { type: Number, default: 50 }
}, { timestamps: true });

export default mongoose.model('Group', groupSchema);
