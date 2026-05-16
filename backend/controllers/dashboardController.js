const { User, Upload, Requirement, Notification } = require('../models');
const requirementService = require('../services/requirementService');

const dashboardController = {
  async getAdminDashboard(req, res, next) {
    try {
      const adminId = req.user.id;

      // Total users
      const totalUsers = await User.count({ where: { role: 'user' } });

      // Upload statistics
      const totalUploads = await Upload.count();
      const approvedUploads = await Upload.count({ where: { status: 'approved' } });
      const rejectedUploads = await Upload.count({ where: { status: 'rejected' } });
      const pendingUploads = await Upload.count({ where: { status: 'submitted' } });

      // Requirement statistics
      const totalRequirements = await Requirement.count({ where: { status: 'active' } });
      const urgentRequirements = await Requirement.count({
        where: { status: 'active', priority: 'urgent' }
      });

      // Recent uploads
      const recentUploads = await Upload.findAll({
        limit: 10,
        order: [['submission_date', 'DESC']],
        include: [
          { model: User, as: 'user', attributes: ['first_name', 'last_name', 'email'] },
          { model: Requirement, as: 'requirement', attributes: ['title'] }
        ]
      });

      // Pending reviews
      const pendingReviews = await Upload.findAll({
        where: { status: 'submitted' },
        include: [
          { model: User, as: 'user', attributes: ['first_name', 'last_name'] },
          { model: Requirement, as: 'requirement', attributes: ['title', 'deadline'] }
        ]
      });

      res.status(200).json({
        message: 'Admin dashboard data retrieved successfully',
        data: {
          stats: {
            totalUsers,
            totalUploads,
            approvedUploads,
            rejectedUploads,
            pendingUploads,
            totalRequirements,
            urgentRequirements
          },
          recentUploads,
          pendingReviews
        }
      });
    } catch (error) {
      next(error);
    }
  },

  async getUserDashboard(req, res, next) {
    try {
      const userId = req.user.id;

      // User requirements with upload status
      const requirements = await Requirement.findAll({
        where: requirementService.getVisibleRequirementWhere(userId),
        include: [
          {
            model: Upload,
            as: 'uploads',
            where: { user_id: userId },
            required: false,
            attributes: ['id', 'status', 'submission_date']
          }
        ]
      });

      const getRequirementStatus = (requirement) => {
        const uploads = requirement.uploads || [];
        if (uploads.some(upload => upload.status === 'approved')) return 'approved';
        if (uploads.some(upload => upload.status === 'submitted')) return 'submitted';
        if (uploads.some(upload => upload.status === 'rejected')) return 'rejected';
        return 'missing';
      };

      const approvedCount = requirements.filter(r => getRequirementStatus(r) === 'approved').length;
      const rejectedCount = requirements.filter(r => getRequirementStatus(r) === 'rejected').length;
      const pendingCount = requirements.filter(r => getRequirementStatus(r) === 'submitted').length;

      // Calculate completion percentage
      const completionPercentage =
        requirements.length > 0
          ? Math.round(
              (approvedCount / requirements.filter(r => r.priority !== 'optional').length) * 100
            ) || 0
          : 0;

      // Unread notifications
      const notifications = await Notification.findAll({
        where: { user_id: userId, is_read: false },
        order: [['created_at', 'DESC']],
        limit: 10
      });

      // Upcoming deadlines
      const today = new Date();
      const upcomingDeadlines = requirements
        .filter(r => new Date(r.deadline) > today)
        .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
        .slice(0, 5);

      res.status(200).json({
        message: 'User dashboard data retrieved successfully',
        data: {
          stats: {
            totalRequirements: requirements.length,
            approvedCount,
            rejectedCount,
            pendingCount,
            completionPercentage
          },
          requirements,
          notifications,
          upcomingDeadlines
        }
      });
    } catch (error) {
      next(error);
    }
  },

  async getUserCompletionStatus(req, res, next) {
    try {
      const userId = req.user.id;

      // Get all users with their completion status
      const users = await User.findAll({
        where: { role: 'user' },
        attributes: ['id', 'first_name', 'last_name', 'email']
      });

      const statusData = await Promise.all(
        users.map(async user => {
          const requirements = await Requirement.findAll({
            where: requirementService.getVisibleRequirementWhere(user.id),
            include: [
              {
                model: Upload,
                as: 'uploads',
                where: { user_id: user.id },
                required: false
              }
            ]
          });

          const approvedCount = requirements.filter(requirement =>
            requirement.uploads?.some(upload => upload.status === 'approved')
          ).length;
          const totalRequired = requirements.filter(r => r.priority !== 'optional').length;

          return {
            userId: user.id,
            name: `${user.first_name} ${user.last_name}`,
            email: user.email,
            totalRequirements: requirements.length,
            completedCount: approvedCount,
            completionPercentage: totalRequired > 0 ? Math.round((approvedCount / totalRequired) * 100) : 0,
            status:
              approvedCount === totalRequired
                ? 'complete'
                : approvedCount > 0
                ? 'in-progress'
                : 'not-started'
          };
        })
      );

      res.status(200).json({
        message: 'User completion status retrieved successfully',
        data: statusData
      });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = dashboardController;
