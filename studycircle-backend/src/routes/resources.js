import express from 'express';
import { authMiddleware } from '../middleware/auth.js'; // use correct export
import { upload, listResources, addLink, addFile, downloadFile, removeResource } from '../controllers/resourceController.js';

const router = express.Router();

// List resources of a group
router.get('/:groupId', authMiddleware, listResources);
// alias to match frontend usage /resources/group/:id
router.get('/group/:groupId', authMiddleware, listResources);

// Add a link resource
router.post('/link/:groupId', authMiddleware, addLink);
// alias to match frontend usage /resources/group/:id/link
router.post('/group/:groupId/link', authMiddleware, addLink);

// Add a file resource (skipping actual upload for now if GridFS is problematic)
router.post('/file/:groupId', authMiddleware, upload.single('file'), addFile);
// alias to match frontend usage /resources/group/:id/file
router.post('/group/:groupId/file', authMiddleware, upload.single('file'), addFile);

// Download file resource
router.get('/download/:id', authMiddleware, downloadFile);
// alias for download path used in frontend
router.get('/file/:id', authMiddleware, downloadFile);

// Remove resource
router.delete('/:id', authMiddleware, removeResource);

export default router;
