const express = require('express');
const router = express.Router();
const requirementController = require('../controllers/requirementController');
const { authMiddleware, adminOnly } = require('../middleware/auth');

// Get all requirements
router.get('/', authMiddleware, requirementController.getAllRequirements);

// Get user's requirements
router.get('/my-requirements', authMiddleware, requirementController.getRequirementsByUser);

// Get requirement statistics (admin route)
router.get('/stats/all', authMiddleware, adminOnly, requirementController.getRequirementStats);

// Create requirement (admin route)
router.post('/', authMiddleware, adminOnly, requirementController.createRequirement);

// Get requirement details
router.get('/:requirementId', authMiddleware, requirementController.getRequirementDetails);

// Update requirement (admin route)
router.put('/:requirementId', authMiddleware, adminOnly, requirementController.updateRequirement);

// Delete requirement (admin route)
router.delete('/:requirementId', authMiddleware, adminOnly, requirementController.deleteRequirement);

module.exports = router;
