const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Requirement = sequelize.define('Requirement', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  allowed_file_types: {
    type: DataTypes.JSON,
    allowNull: false,
    comment: 'Allowed file extensions as JSON array'
  },
  max_file_size: {
    type: DataTypes.INTEGER,
    defaultValue: 10485760, // 10MB
    comment: 'Max file size in bytes'
  },
  priority: {
    type: DataTypes.ENUM('required', 'optional', 'urgent'),
    defaultValue: 'required'
  },
  deadline: {
    type: DataTypes.DATE,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('active', 'archived'),
    defaultValue: 'active'
  },
  is_multi_file: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Allow multiple file uploads'
  },
  created_by: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  assigned_to: {
    type: DataTypes.STRING(36),
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    },
    comment: 'Specific user this requirement is assigned to. Null means global requirement.'
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'requirements',
  timestamps: false
});

module.exports = Requirement;
