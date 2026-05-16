const { Requirement, User, Upload, Notification, ActivityLog } = require('../models');
const { sendEmail, emailTemplates } = require('../utils/emailService');
const { validateRequirement } = require('../utils/validators');
const { Op } = require('sequelize');

const getVisibleRequirementWhere = (userId) => ({
  status: 'active',
  [Op.or]: [
    { assigned_to: null },
    { assigned_to: userId }
  ]
});

const normalizeAllowedFileTypes = (allowedFileTypes) => {
  if (Array.isArray(allowedFileTypes)) {
    return allowedFileTypes.map(type => String(type).trim().toLowerCase()).filter(Boolean);
  }

  if (typeof allowedFileTypes === 'string') {
    return allowedFileTypes.split(',').map(type => type.trim().toLowerCase()).filter(Boolean);
  }

  return [];
};

const requirementService = {
  async createRequirement(requirementData, adminId) {
    try {
      const assignedTo = requirementData.assigned_to || requirementData.assignedUserId || null;
      const allowedFileTypes = normalizeAllowedFileTypes(requirementData.allowed_file_types);
      const requirementPayload = {
        ...requirementData,
        allowed_file_types: allowedFileTypes
      };

      // Validate requirement
      const validation = validateRequirement(requirementPayload);
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '));
      }

      let assignedUser = null;
      if (assignedTo) {
        assignedUser = await User.findOne({
          where: { id: assignedTo, role: 'user', is_active: true }
        });

        if (!assignedUser) {
          throw new Error('Assigned user not found');
        }
      }

      // Create requirement
      const requirement = await Requirement.create({
        title: requirementPayload.title,
        description: requirementPayload.description,
        allowed_file_types: allowedFileTypes,
        max_file_size: requirementPayload.max_file_size || 10485760,
        priority: requirementPayload.priority,
        deadline: requirementPayload.deadline,
        status: 'active',
        is_multi_file: requirementPayload.is_multi_file || false,
        created_by: adminId,
        assigned_to: assignedTo
      });

      // Log activity
      await ActivityLog.create({
        user_id: adminId,
        action_type: 'requirement_created',
        description: `Created requirement: ${requirement.title}`,
        related_model: 'requirement',
        related_id: requirement.id
      });

      // Notify the assigned user, or all users for global requirements.
      const users = assignedUser
        ? [assignedUser]
        : await User.findAll({ where: { role: 'user', is_active: true } });

      for (const user of users) {
        await Notification.create({
          user_id: user.id,
          type: 'new_requirement',
          title: 'New Requirement',
          message: `New requirement "${requirement.title}" has been assigned to you.`,
          related_requirement_id: requirement.id
        });

        // Send email
        await sendEmail(
          user.email,
          'New Requirement Assigned',
          emailTemplates.newRequirement(user.first_name, requirement.title, requirement.deadline)
        );
      }

      return requirement;
    } catch (error) {
      throw error;
    }
  },

  async updateRequirement(requirementId, updateData, adminId) {
    try {
      const requirement = await Requirement.findByPk(requirementId);
      if (!requirement) {
        throw new Error('Requirement not found');
      }

      const nextAssignedTo =
        updateData.assigned_to !== undefined
          ? updateData.assigned_to
          : updateData.assignedUserId !== undefined
          ? updateData.assignedUserId
          : requirement.assigned_to;

      if (nextAssignedTo) {
        const assignedUser = await User.findOne({
          where: { id: nextAssignedTo, role: 'user', is_active: true }
        });

        if (!assignedUser) {
          throw new Error('Assigned user not found');
        }
      }

      const normalizedUpdate = { ...updateData, assigned_to: nextAssignedTo || null };
      delete normalizedUpdate.assignedUserId;

      if (updateData.allowed_file_types !== undefined) {
        normalizedUpdate.allowed_file_types = normalizeAllowedFileTypes(updateData.allowed_file_types);
      }

      // Validate updated requirement
      if (updateData.title || updateData.description || updateData.deadline || updateData.allowed_file_types) {
        const validation = validateRequirement({ ...requirement.toJSON(), ...normalizedUpdate });
        if (!validation.isValid) {
          throw new Error(validation.errors.join(', '));
        }
      }

      // Update requirement
      await requirement.update(normalizedUpdate);

      // Log activity
      await ActivityLog.create({
        user_id: adminId,
        action_type: 'requirement_updated',
        description: `Updated requirement: ${requirement.title}`,
        related_model: 'requirement',
        related_id: requirementId
      });

      return requirement;
    } catch (error) {
      throw error;
    }
  },

  async deleteRequirement(requirementId, adminId) {
    try {
      const requirement = await Requirement.findByPk(requirementId);
      if (!requirement) {
        throw new Error('Requirement not found');
      }

      // Archive instead of delete (soft delete)
      requirement.status = 'archived';
      await requirement.save();

      // Log activity
      await ActivityLog.create({
        user_id: adminId,
        action_type: 'requirement_deleted',
        description: `Deleted requirement: ${requirement.title}`,
        related_model: 'requirement',
        related_id: requirementId
      });

      return { message: 'Requirement archived successfully' };
    } catch (error) {
      throw error;
    }
  },

  async getAllRequirements(filters = {}) {
    try {
      const where = { status: 'active' };

      if (filters.priority) {
        where.priority = filters.priority;
      }

      if (filters.assignedTo) {
        where.assigned_to = filters.assignedTo;
      }

      if (filters.search) {
        where[Op.or] = [
          { title: { [Op.like]: `%${filters.search}%` } },
          { description: { [Op.like]: `%${filters.search}%` } }
        ];
      }

      const requirements = await Requirement.findAll({
        where,
        include: [
          {
            model: User,
            as: 'creator',
            attributes: ['id', 'first_name', 'last_name', 'email']
          },
          {
            model: User,
            as: 'assignedUser',
            attributes: ['id', 'first_name', 'last_name', 'email'],
            required: false
          },
          {
            model: Upload,
            as: 'uploads',
            attributes: ['id', 'status']
          }
        ],
        order: [['deadline', 'ASC']]
      });

      return requirements;
    } catch (error) {
      throw error;
    }
  },

  async getRequirementsByUser(userId) {
    try {
      const requirements = await Requirement.findAll({
        where: getVisibleRequirementWhere(userId),
        include: [
          {
            model: Upload,
            as: 'uploads',
            where: { user_id: userId },
            required: false
          }
        ],
        order: [['deadline', 'ASC']]
      });

      return requirements;
    } catch (error) {
      throw error;
    }
  },

  async getRequirementDetails(requirementId) {
    try {
      const requirement = await Requirement.findByPk(requirementId, {
        include: [
          {
            model: User,
            as: 'creator',
            attributes: ['id', 'first_name', 'last_name', 'email']
          },
          {
            model: User,
            as: 'assignedUser',
            attributes: ['id', 'first_name', 'last_name', 'email'],
            required: false
          },
          {
            model: Upload,
            as: 'uploads',
            attributes: ['id', 'user_id', 'status', 'submission_date', 'approval_date']
          }
        ]
      });

      if (!requirement) {
        throw new Error('Requirement not found');
      }

      return requirement;
    } catch (error) {
      throw error;
    }
  },

  getVisibleRequirementWhere
};

module.exports = requirementService;
