const { Upload, Requirement, User, Notification, Comment, ActivityLog } = require('../models');
const { sendEmail, emailTemplates } = require('../utils/emailService');
const fs = require('fs');
const path = require('path');
const { Op } = require('sequelize');

const uploadService = {
  async uploadFile(fileData, userId, requirementId) {
    try {
      // Check if requirement exists
      const requirement = await Requirement.findByPk(requirementId);
      if (!requirement) {
        throw new Error('Requirement not found');
      }

      if (requirement.assigned_to && requirement.assigned_to !== userId) {
        throw new Error('This requirement is not assigned to you');
      }

      // Check if deadline passed
      if (new Date() > new Date(requirement.deadline)) {
        throw new Error('Deadline for this requirement has passed');
      }

      // Check if user already uploaded (for non-multi-file requirements)
      if (!requirement.is_multi_file) {
        const existingUpload = await Upload.findOne({
          where: {
            requirement_id: requirementId,
            user_id: userId,
            status: ['submitted', 'pending', 'approved']
          }
        });
        if (existingUpload && existingUpload.status === 'approved') {
          throw new Error('You have already uploaded and approved file for this requirement');
        }
        if (existingUpload) {
          throw new Error('You already have a file waiting for admin approval');
        }
      }

      // Create upload record
      const upload = await Upload.create({
        requirement_id: requirementId,
        user_id: userId,
        file_name: fileData.filename,
        original_file_name: fileData.originalname,
        file_path: fileData.path,
        file_size: fileData.size,
        file_type: fileData.mimetype,
        status: 'submitted'
      });

      // Log activity
      await ActivityLog.create({
        user_id: userId,
        action_type: 'upload',
        description: `Uploaded file for requirement: ${requirement.title}`,
        related_model: 'upload',
        related_id: upload.id
      });

      // Notify admins about new upload
      const admins = await User.findAll({ where: { role: 'admin' } });
      const user = await User.findByPk(userId);

      for (const admin of admins) {
        await Notification.create({
          user_id: admin.id,
          type: 'file_uploaded',
          title: 'New File Upload',
          message: `${user.first_name} ${user.last_name} uploaded a file for "${requirement.title}"`,
          related_requirement_id: requirementId,
          related_upload_id: upload.id
        });
      }

      return upload;
    } catch (error) {
      // Delete file if upload creation failed
      if (fileData.path && fs.existsSync(fileData.path)) {
        fs.unlinkSync(fileData.path);
      }
      throw error;
    }
  },

  async approveUpload(uploadId, adminId, remarks = null) {
    try {
      const upload = await Upload.findByPk(uploadId);
      if (!upload) {
        throw new Error('Upload not found');
      }

      // Update upload status
      upload.status = 'approved';
      upload.approved_by = adminId;
      upload.approval_date = new Date();
      upload.admin_remarks = remarks;
      await upload.save();

      // Log activity
      await ActivityLog.create({
        user_id: adminId,
        action_type: 'approval',
        description: `Approved file upload: ${upload.original_file_name}`,
        related_model: 'upload',
        related_id: uploadId
      });

      // Notify user
      const user = await User.findByPk(upload.user_id);
      const requirement = await Requirement.findByPk(upload.requirement_id);

      await Notification.create({
        user_id: upload.user_id,
        type: 'file_approved',
        title: 'File Approved',
        message: `Your file for "${requirement.title}" has been approved.`,
        related_requirement_id: upload.requirement_id,
        related_upload_id: uploadId
      });

      // Send email
      await sendEmail(
        user.email,
        'File Approved',
        emailTemplates.fileApproved(user.first_name, requirement.title)
      );

      return upload;
    } catch (error) {
      throw error;
    }
  },

  async rejectUpload(uploadId, adminId, rejectionReason, remarks = null) {
    try {
      const upload = await Upload.findByPk(uploadId);
      if (!upload) {
        throw new Error('Upload not found');
      }

      // Update upload status
      upload.status = 'rejected';
      upload.rejected_reason = rejectionReason;
      upload.admin_remarks = remarks;
      upload.rejection_date = new Date();
      await upload.save();

      // Log activity
      await ActivityLog.create({
        user_id: adminId,
        action_type: 'rejection',
        description: `Rejected file upload: ${upload.original_file_name}. Reason: ${rejectionReason}`,
        related_model: 'upload',
        related_id: uploadId
      });

      // Notify user
      const user = await User.findByPk(upload.user_id);
      const requirement = await Requirement.findByPk(upload.requirement_id);

      await Notification.create({
        user_id: upload.user_id,
        type: 'file_rejected',
        title: 'File Rejected',
        message: `Your file for "${requirement.title}" has been rejected. Please re-upload.`,
        related_requirement_id: upload.requirement_id,
        related_upload_id: uploadId
      });

      // Send email
      await sendEmail(
        user.email,
        'File Rejected - Please Re-upload',
        emailTemplates.fileRejected(user.first_name, requirement.title, rejectionReason)
      );

      return upload;
    } catch (error) {
      throw error;
    }
  },

  async getUploadHistory(uploadId) {
    try {
      const upload = await Upload.findByPk(uploadId, {
        include: [
          { model: User, as: 'user', attributes: ['id', 'first_name', 'last_name', 'email'] },
          { model: User, as: 'approvedBy', attributes: ['id', 'first_name', 'last_name'] },
          {
            model: Comment,
            as: 'comments',
            include: [{ model: User, as: 'commenter', attributes: ['id', 'first_name', 'last_name'] }]
          }
        ]
      });

      return upload;
    } catch (error) {
      throw error;
    }
  },

  async deleteUpload(uploadId) {
    try {
      const upload = await Upload.findByPk(uploadId);
      if (!upload) {
        throw new Error('Upload not found');
      }

      // Delete file from storage
      if (fs.existsSync(upload.file_path)) {
        fs.unlinkSync(upload.file_path);
      }

      // Delete upload record
      await upload.destroy();

      return { message: 'Upload deleted successfully' };
    } catch (error) {
      throw error;
    }
  },

  async downloadFile(uploadId, userId) {
    try {
      const upload = await Upload.findByPk(uploadId);
      if (!upload) {
        throw new Error('File not found');
      }

      // Check authorization
      const user = await User.findByPk(userId);
      if (user.role !== 'admin' && upload.user_id !== userId) {
        throw new Error('Unauthorized access');
      }

      // Check if file exists
      if (!fs.existsSync(upload.file_path)) {
        throw new Error('File not found on server');
      }

      return {
        filePath: upload.file_path,
        fileName: upload.original_file_name
      };
    } catch (error) {
      throw error;
    }
  }
};

module.exports = uploadService;
