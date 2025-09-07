// resourceController.js
import mongoose from 'mongoose';
import multer from 'multer';
import Resource from '../models/Resource.js';
import { autoTag } from '../utils/tags.js';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// --------------------
// Fix dotenv for ES Modules
// --------------------
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env explicitly
dotenv.config({ path: path.join(__dirname, '../../.env') });

// --------------------
// Multer disk storage (stable)
// --------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../../uploads')),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});

export const upload = multer({ storage });

// --------------------
// Controller functions
// --------------------

// List all resources for a group
export const listResources = async (req, res) => {
  const { groupId } = req.params;
  const resources = await Resource.find({ groupId }).sort({ createdAt: -1 });
  res.json(resources);
};

// Add a link-type resource
export const addLink = async (req, res) => {
  const { groupId } = req.params;
  const { title, url } = req.body;
  if (!title || !url) return res.status(400).json({ message: 'Title & URL required' });

  const tags = autoTag(`${title} ${url}`);
  const resource = await Resource.create({
    groupId,
    type: 'link',
    title,
    url,
    tags,
    addedBy: req.user._id
  });

  res.json(resource);
};

// Add a file-type resource
export const addFile = async (req, res) => {
  const { groupId } = req.params;
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

  const tags = autoTag(req.file.originalname);
  const resourcePayload = {
    groupId,
    type: 'file',
    title: req.file.originalname,
    fileName: req.file.filename,
    tags,
    addedBy: req.user._id
  };
  if (req.file.path) resourcePayload.filePath = req.file.path;
  if (req.file.mimetype) resourcePayload.contentType = req.file.mimetype;

  const resource = await Resource.create(resourcePayload);

  res.json(resource);
};

// Download a file
export const downloadFile = async (req, res) => {
  const { id } = req.params;
  const resource = await Resource.findById(id);
  if (!resource || !resource.filePath) return res.status(404).json({ message: 'File not found' });
  res.set('Content-Type', resource.contentType || 'application/octet-stream');
  res.download(resource.filePath, resource.fileName || 'file');
};

// Remove a resource
export const removeResource = async (req, res) => {
  const { id } = req.params;
  const resource = await Resource.findById(id);
  if (!resource) return res.status(404).json({ message: 'Resource not found' });

  // If using disk storage, deleting the DB record is enough; optional: unlink file

  await Resource.findByIdAndDelete(id);
  res.json({ ok: true });
};
