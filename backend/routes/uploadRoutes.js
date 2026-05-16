const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/uploadController');
const { authMiddleware, adminOnly } = require('../middleware/auth');
const upload = require('../config/multer');

// Upload file (user route)
router.post('/upload', authMiddleware, upload.single('file'), uploadController.uploadFile);

// Get uploads by user
router.get('/my-uploads', authMiddleware, uploadController.getUploadsByUser);

// Get all uploads (admin route)
router.get('/all', authMiddleware, adminOnly, uploadController.getAllUploads);

// Get uploads by requirement (admin route)
router.get('/requirement/:requirementId', authMiddleware, adminOnly, uploadController.getUploadsByRequirement);

// Get upload history
router.get('/history/:uploadId', authMiddleware, uploadController.getUploadHistory);

// Download file
router.get('/download/:uploadId', authMiddleware, uploadController.downloadFile);

// Get upload statistics (admin route)
router.get('/stats/all', authMiddleware, adminOnly, uploadController.getUploadStats);

// Approve upload (admin route)
router.put('/:uploadId/approve', authMiddleware, adminOnly, uploadController.approveUpload);

// Reject upload (admin route)
router.put('/:uploadId/reject', authMiddleware, adminOnly, uploadController.rejectUpload);

// Delete upload (admin route)
router.delete('/:uploadId', authMiddleware, adminOnly, uploadController.deleteUpload);

module.exports = router;
