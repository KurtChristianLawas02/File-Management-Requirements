const requirementService = require('../services/requirementService');
const { Requirement } = require('../models');

const requirementController = {
  async createRequirement(req, res, next) {
    try {
      const adminId = req.user.id;

      const requirement = await requirementService.createRequirement(req.body, adminId);

      res.status(201).json({
        message: 'Requirement created successfully',
        data: requirement
      });
    } catch (error) {
      next(error);
    }
  },

  async updateRequirement(req, res, next) {
    try {
      const { requirementId } = req.params;
      const adminId = req.user.id;

      const requirement = await requirementService.updateRequirement(
        requirementId,
        req.body,
        adminId
      );

      res.status(200).json({
        message: 'Requirement updated successfully',
        data: requirement
      });
    } catch (error) {
      next(error);
    }
  },

  async deleteRequirement(req, res, next) {
    try {
      const { requirementId } = req.params;
      const adminId = req.user.id;

      const result = await requirementService.deleteRequirement(requirementId, adminId);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  },

  async getAllRequirements(req, res, next) {
    try {
      const { priority, search, assignedTo } = req.query;

      const requirements = await requirementService.getAllRequirements({
        priority,
        search,
        assignedTo
      });

      res.status(200).json({
        message: 'Requirements retrieved successfully',
        data: requirements
      });
    } catch (error) {
      next(error);
    }
  },

  async getRequirementsByUser(req, res, next) {
    try {
      const userId = req.user.id;

      const requirements = await requirementService.getRequirementsByUser(userId);

      res.status(200).json({
        message: 'Your requirements retrieved successfully',
        data: requirements
      });
    } catch (error) {
      next(error);
    }
  },

  async getRequirementDetails(req, res, next) {
    try {
      const { requirementId } = req.params;

      const requirement = await requirementService.getRequirementDetails(requirementId);

      res.status(200).json({
        message: 'Requirement details retrieved successfully',
        data: requirement
      });
    } catch (error) {
      next(error);
    }
  },

  async getRequirementStats(req, res, next) {
    try {
      const totalRequirements = await Requirement.count({ where: { status: 'active' } });
      const urgentRequirements = await Requirement.count({
        where: { status: 'active', priority: 'urgent' }
      });
      const archivedRequirements = await Requirement.count({
        where: { status: 'archived' }
      });

      res.status(200).json({
        message: 'Requirement statistics retrieved successfully',
        data: {
          totalRequirements,
          urgentRequirements,
          archivedRequirements
        }
      });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = requirementController;
