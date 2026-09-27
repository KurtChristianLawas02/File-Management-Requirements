const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { validateEmail, validatePassword } = require('../utils/validators');
const { sendEmail, emailTemplates } = require('../utils/emailService');
const { createClient } = require('@supabase/supabase-js');
require('../config/env');

const verifySupabaseAccessToken = async (accessToken) => {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Supabase server configuration is missing');
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const { data, error } = await supabase.auth.getUser(accessToken);

  if (error || !data.user?.email) {
    const authError = new Error('Invalid or expired Supabase session');
    authError.statusCode = 401;
    throw authError;
  }

  return data.user;
};

const authService = {
  async register(userData) {
    try {
      // Validate email
      if (!validateEmail(userData.email)) {
        throw new Error('Invalid email format');
      }

      // Validate password
      if (!validatePassword(userData.password)) {
        throw new Error(
          'Password must be at least 8 characters with uppercase, lowercase, and number'
        );
      }

      // Check if user exists
      const existingUser = await User.findOne({ where: { email: userData.email } });
      if (existingUser) {
        throw new Error('Email already registered');
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(userData.password, salt);

      // Create user
      const user = await User.create({
        first_name: userData.first_name,
        last_name: userData.last_name,
        email: userData.email,
        password: hashedPassword,
        phone: userData.phone || null,
        department: userData.department || null,
        role: 'user' // Default role
      });

      // Send welcome email
      await sendEmail(
        user.email,
        'Welcome to File Management System',
        emailTemplates.welcomeUser(user.first_name)
      );

      return {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role
      };
    } catch (error) {
      throw error;
    }
  },

  async login(email, password) {
    try {
      // Find user
      const user = await User.findOne({ where: { email } });
      if (!user) {
        throw new Error('Invalid email or password');
      }

      // Check if user is active
      if (!user.is_active) {
        throw new Error('Your account has been deactivated');
      }

      // Compare passwords
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new Error('Invalid email or password');
      }

      // Update last login
      user.last_login = new Date();
      await user.save();

      // Generate JWT token
      const token = jwt.sign(
        {
          id: user.id,
          email: user.email,
          role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      return {
        token,
        user: {
          id: user.id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role,
          phone: user.phone,
          department: user.department
        }
      };
    } catch (error) {
      throw error;
    }
  },

  async loginWithSupabase(accessToken) {
    const authUser = await verifySupabaseAccessToken(accessToken);
    const user = await User.findOne({
      where: { email: authUser.email.toLowerCase(), is_active: true }
    });

    if (!user) {
      const error = new Error('No active application account is linked to this Supabase email');
      error.statusCode = 403;
      throw error;
    }

    user.last_login = new Date();
    await user.save();

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        phone: user.phone,
        department: user.department
      }
    };
  },

  async changePassword(userId, oldPassword, newPassword) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Verify old password
      const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
      if (!isPasswordValid) {
        throw new Error('Current password is incorrect');
      }

      // Validate new password
      if (!validatePassword(newPassword)) {
        throw new Error(
          'New password must be at least 8 characters with uppercase, lowercase, and number'
        );
      }

      // Update password
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(newPassword, salt);
      await user.save();

      return { message: 'Password updated successfully' };
    } catch (error) {
      throw error;
    }
  },

  async resetPassword(userId, newPassword) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Validate new password
      if (!validatePassword(newPassword)) {
        throw new Error(
          'New password must be at least 8 characters with uppercase, lowercase, and number'
        );
      }

      // Update password
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(newPassword, salt);
      await user.save();

      return { message: 'Password reset successfully' };
    } catch (error) {
      throw error;
    }
  }
};

module.exports = authService;
