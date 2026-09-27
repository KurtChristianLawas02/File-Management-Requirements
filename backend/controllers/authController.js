const authService = require('../services/authService');

const authController = {
  async register(req, res, next) {
    try {
      const result = await authService.register(req.body);
      res.status(201).json({
        message: 'User registered successfully',
        user: result
      });
    } catch (error) {
      next(error);
    }
  },

  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
      }

      const result = await authService.login(email, password);
      res.status(200).json({
        message: 'Login successful',
        data: result
      });
    } catch (error) {
      next(error);
    }
  },

  async loginWithSupabase(req, res, next) {
    try {
      const { accessToken } = req.body;

      if (!accessToken) {
        return res.status(400).json({ message: 'Supabase access token is required' });
      }

      const result = await authService.loginWithSupabase(accessToken);
      res.status(200).json({
        message: 'Login successful',
        data: result
      });
    } catch (error) {
      next(error);
    }
  },

  async changePassword(req, res, next) {
    try {
      const { oldPassword, newPassword } = req.body;
      const userId = req.user.id;

      if (!oldPassword || !newPassword) {
        return res.status(400).json({ message: 'Old and new passwords are required' });
      }

      const result = await authService.changePassword(userId, oldPassword, newPassword);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  },

  async resetPassword(req, res, next) {
    try {
      const { userId, newPassword } = req.body;

      if (!userId || !newPassword) {
        return res.status(400).json({ message: 'User ID and new password are required' });
      }

      const result = await authService.resetPassword(userId, newPassword);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
};

module.exports = authController;
