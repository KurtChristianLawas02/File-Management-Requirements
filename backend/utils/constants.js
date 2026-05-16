// User Roles
const ROLES = {
  ADMIN: 'admin',
  USER: 'user'
};

// Requirement Status
const REQUIREMENT_STATUS = {
  ACTIVE: 'active',
  ARCHIVED: 'archived'
};

// Requirement Priority
const PRIORITY = {
  REQUIRED: 'required',
  OPTIONAL: 'optional',
  URGENT: 'urgent'
};

// Upload Status
const UPLOAD_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  SUBMITTED: 'submitted'
};

// Notification Types
const NOTIFICATION_TYPES = {
  NEW_REQUIREMENT: 'new_requirement',
  FILE_APPROVED: 'file_approved',
  FILE_REJECTED: 'file_rejected',
  DEADLINE_REMINDER: 'deadline_reminder',
  FILE_UPLOADED: 'file_uploaded',
  UPLOAD_REQUESTED: 'upload_requested'
};

// Activity Types
const ACTIVITY_TYPES = {
  LOGIN: 'login',
  LOGOUT: 'logout',
  UPLOAD: 'upload',
  APPROVAL: 'approval',
  REJECTION: 'rejection',
  REQUIREMENT_CREATED: 'requirement_created',
  REQUIREMENT_UPDATED: 'requirement_updated',
  REQUIREMENT_DELETED: 'requirement_deleted',
  COMMENT_ADDED: 'comment_added'
};

module.exports = {
  ROLES,
  REQUIREMENT_STATUS,
  PRIORITY,
  UPLOAD_STATUS,
  NOTIFICATION_TYPES,
  ACTIVITY_TYPES
};
