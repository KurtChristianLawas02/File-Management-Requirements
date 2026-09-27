const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authMiddleware, adminOnly } = require('../middleware/auth');

// Public routes
router.post('/login', authController.login);
router.post('/supabase', authController.loginWithSupabase);

// Protected routes
router.post('/register', authMiddleware, adminOnly, authController.register);
router.put('/change-password', authMiddleware, authController.changePassword);
router.post('/reset-password', authMiddleware, authController.resetPassword);

module.exports = router;
