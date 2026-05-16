const User = require('./User');
const Requirement = require('./Requirement');
const Upload = require('./Upload');
const Notification = require('./Notification');
const ActivityLog = require('./ActivityLog');
const Comment = require('./Comment');

// Define relationships
User.hasMany(Requirement, { foreignKey: 'created_by', as: 'createdRequirements' });
Requirement.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

User.hasMany(Requirement, { foreignKey: 'assigned_to', as: 'assignedRequirements' });
Requirement.belongsTo(User, { foreignKey: 'assigned_to', as: 'assignedUser' });

User.hasMany(Upload, { foreignKey: 'user_id', as: 'uploads' });
Upload.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Requirement.hasMany(Upload, { foreignKey: 'requirement_id', as: 'uploads' });
Upload.belongsTo(Requirement, { foreignKey: 'requirement_id', as: 'requirement' });

Upload.belongsTo(User, { foreignKey: 'approved_by', as: 'approvedBy' });

User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(ActivityLog, { foreignKey: 'user_id', as: 'activityLogs' });
ActivityLog.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Upload.hasMany(Comment, { foreignKey: 'upload_id', as: 'comments' });
Comment.belongsTo(Upload, { foreignKey: 'upload_id', as: 'upload' });

User.hasMany(Comment, { foreignKey: 'user_id', as: 'comments' });
Comment.belongsTo(User, { foreignKey: 'user_id', as: 'commenter' });

module.exports = {
  User,
  Requirement,
  Upload,
  Notification,
  ActivityLog,
  Comment
};
