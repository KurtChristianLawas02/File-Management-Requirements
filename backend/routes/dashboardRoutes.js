const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { authMiddleware, adminOnly } = require('../middleware/auth');

// Admin dashboard
router.get('/admin', authMiddleware, adminOnly, dashboardController.getAdminDashboard);

// User dashboard
router.get('/user', authMiddleware, dashboardController.getUserDashboard);

// User completion status (admin route)
router.get('/completion/all', authMiddleware, adminOnly, dashboardController.getUserCompletionStatus);

module.exports = router;
