const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ActivityLog = sequelize.define('ActivityLog', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  action_type: {
    type: DataTypes.ENUM(
      'login',
      'logout',
      'upload',
      'approval',
      'rejection',
      'requirement_created',
      'requirement_updated',
      'requirement_deleted',
      'comment_added'
    ),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  related_model: {
    type: DataTypes.STRING, // 'requirement', 'upload', 'user', etc.
  },
  related_id: {
    type: DataTypes.UUID
  },
  ip_address: {
    type: DataTypes.STRING
  },
  user_agent: {
    type: DataTypes.STRING
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'activity_logs',
  timestamps: false
});

module.exports = ActivityLog;
