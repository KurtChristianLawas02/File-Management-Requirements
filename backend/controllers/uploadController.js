const uploadService = require('../services/uploadService');
const { Upload, Requirement, User } = require('../models');
const { Op } = require('sequelize');

const uploadController = {
  async uploadFile(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      const { requirementId } = req.body;
      const userId = req.user.id;

      if (!requirementId) {
        return res.status(400).json({ message: 'Requirement ID is required' });
      }

      const upload = await uploadService.uploadFile(req.file, userId, requirementId);

      res.status(201).json({
        message: 'File uploaded successfully',
        data: upload
      });
    } catch (error) {
      next(error);
    }
  },

  async approveUpload(req, res, next) {
    try {
      const { uploadId } = req.params;
      const { remarks } = req.body;
      const adminId = req.user.id;

      const upload = await uploadService.approveUpload(uploadId, adminId, remarks);

      res.status(200).json({
        message: 'File approved successfully',
        data: upload
      });
    } catch (error) {
      next(error);
    }
  },

  async rejectUpload(req, res, next) {
    try {
      const { uploadId } = req.params;
      const { rejectionReason, remarks } = req.body;
      const adminId = req.user.id;

      if (!rejectionReason) {
        return res.status(400).json({ message: 'Rejection reason is required' });
      }

      const upload = await uploadService.rejectUpload(
        uploadId,
        adminId,
        rejectionReason,
        remarks
      );

      res.status(200).json({
        message: 'File rejected successfully',
        data: upload
      });
    } catch (error) {
      next(error);
    }
  },

  async getUploadsByRequirement(req, res, next) {
    try {
      const { requirementId } = req.params;

      const uploads = await Upload.findAll({
        where: { requirement_id: requirementId },
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'first_name', 'last_name', 'email']
          },
          {
            model: User,
            as: 'approvedBy',
            attributes: ['id', 'first_name', 'last_name']
          }
        ],
        order: [['submission_date', 'DESC']]
      });

      res.status(200).json({
        message: 'Uploads retrieved successfully',
        data: uploads
      });
    } catch (error) {
      next(error);
    }
  },

  async getAllUploads(req, res, next) {
    try {
      const uploads = await Upload.findAll({
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'first_name', 'last_name', 'email']
          },
          {
            model: Requirement,
            as: 'requirement',
            attributes: ['id', 'title', 'deadline', 'priority']
          },
          {
            model: User,
            as: 'approvedBy',
            attributes: ['id', 'first_name', 'last_name']
          }
        ],
        order: [['submission_date', 'DESC']]
      });

      res.status(200).json({
        message: 'Uploads retrieved successfully',
        data: uploads
      });
    } catch (error) {
      next(error);
    }
  },

  async getUploadsByUser(req, res, next) {
    try {
      const userId = req.user.id;

      const uploads = await Upload.findAll({
        where: { user_id: userId },
        include: [
          {
            model: Requirement,
            as: 'requirement',
            attributes: ['id', 'title', 'deadline', 'priority']
          }
        ],
        order: [['submission_date', 'DESC']]
      });

      res.status(200).json({
        message: 'Your uploads retrieved successfully',
        data: uploads
      });
    } catch (error) {
      next(error);
    }
  },

  async getUploadHistory(req, res, next) {
    try {
      const { uploadId } = req.params;

      const upload = await uploadService.getUploadHistory(uploadId);

      res.status(200).json({
        message: 'Upload history retrieved successfully',
        data: upload
      });
    } catch (error) {
      next(error);
    }
  },

  async deleteUpload(req, res, next) {
    try {
      const { uploadId } = req.params;

      const result = await uploadService.deleteUpload(uploadId);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  },

  async downloadFile(req, res, next) {
    try {
      const { uploadId } = req.params;
      const userId = req.user.id;

      const fileData = await uploadService.downloadFile(uploadId, userId);

      res.download(fileData.filePath, fileData.fileName);
    } catch (error) {
      next(error);
    }
  },

  async getUploadStats(req, res, next) {
    try {
      const totalUploads = await Upload.count();
      const approvedUploads = await Upload.count({ where: { status: 'approved' } });
      const rejectedUploads = await Upload.count({ where: { status: 'rejected' } });
      const pendingUploads = await Upload.count({ where: { status: 'submitted' } });

      res.status(200).json({
        message: 'Upload statistics retrieved successfully',
        data: {
          totalUploads,
          approvedUploads,
          rejectedUploads,
          pendingUploads
        }
      });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = uploadController;
