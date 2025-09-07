import mongoose from 'mongoose';

const resourceSchema = new mongoose.Schema({
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', index: true, required: true },
  type: { type: String, enum: ['file', 'link'], required: true },
  title: { type: String, required: true },
  url: { type: String }, // for links
  fileId: { type: mongoose.Schema.Types.ObjectId }, // legacy GridFS id (optional)
  fileName: { type: String },
  filePath: { type: String }, // local disk path (for disk storage)
  contentType: { type: String },
  tags: [{ type: String }],
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

export default mongoose.model('Resource', resourceSchema);
