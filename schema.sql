-- File Management System Database Schema
-- Created for: File Management System with Admin/User Roles
-- Database: file_management_db
-- Engine: InnoDB
-- Charset: utf8mb4

-- ============================================================
-- DROP EXISTING DATABASE (Uncomment if needed for fresh start)
-- ============================================================
-- DROP DATABASE IF EXISTS file_management_db;

-- ============================================================
-- CREATE DATABASE
-- ============================================================
CREATE DATABASE IF NOT EXISTS file_management_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE file_management_db;

-- ============================================================
-- TABLE: users
-- Description: User accounts with authentication and profile info
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) NOT NULL,
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  department VARCHAR(255),
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  last_login DATETIME,
  profile_picture VARCHAR(255),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY unique_email (email),
  INDEX idx_role (role),
  INDEX idx_is_active (is_active),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: requirements
-- Description: Document requirements created by admins
-- ============================================================
CREATE TABLE IF NOT EXISTS requirements (
  id VARCHAR(36) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description LONGTEXT NOT NULL,
  allowed_file_types JSON NOT NULL COMMENT 'Allowed file extensions as JSON array',
  max_file_size INT NOT NULL DEFAULT 10485760 COMMENT 'Max file size in bytes (default: 10MB)',
  priority ENUM('required', 'optional', 'urgent') NOT NULL DEFAULT 'required',
  deadline DATETIME NOT NULL,
  status ENUM('active', 'archived') NOT NULL DEFAULT 'active',
  is_multi_file TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Allow multiple file uploads',
  created_by VARCHAR(36) NOT NULL,
  assigned_to VARCHAR(36),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_status (status),
  INDEX idx_priority (priority),
  INDEX idx_deadline (deadline),
  INDEX idx_created_by (created_by),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: uploads
-- Description: File uploads and submission tracking
-- ============================================================
CREATE TABLE IF NOT EXISTS uploads (
  id VARCHAR(36) NOT NULL,
  requirement_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  original_file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  file_size INT NOT NULL,
  file_type VARCHAR(50) NOT NULL,
  status ENUM('pending', 'approved', 'rejected', 'submitted') NOT NULL DEFAULT 'submitted',
  approved_by VARCHAR(36),
  rejected_reason LONGTEXT,
  admin_remarks LONGTEXT,
  submission_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  approval_date DATETIME,
  rejection_date DATETIME,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  FOREIGN KEY (requirement_id) REFERENCES requirements(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_requirement_id (requirement_id),
  INDEX idx_user_id (user_id),
  INDEX idx_status (status),
  INDEX idx_submission_date (submission_date),
  INDEX idx_approval_date (approval_date),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: notifications
-- Description: User notifications for various system events
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  type ENUM(
    'new_requirement',
    'file_approved',
    'file_rejected',
    'deadline_reminder',
    'file_uploaded',
    'upload_requested'
  ) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message LONGTEXT NOT NULL,
  related_requirement_id VARCHAR(36),
  related_upload_id VARCHAR(36),
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  action_url VARCHAR(500),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (related_requirement_id) REFERENCES requirements(id) ON DELETE SET NULL,
  FOREIGN KEY (related_upload_id) REFERENCES uploads(id) ON DELETE SET NULL,
  INDEX idx_user_id (user_id),
  INDEX idx_type (type),
  INDEX idx_is_read (is_read),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: activity_logs
-- Description: Audit trail for all system actions
-- ============================================================
CREATE TABLE IF NOT EXISTS activity_logs (
  id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  action_type ENUM(
    'login',
    'logout',
    'upload',
    'approval',
    'rejection',
    'requirement_created',
    'requirement_updated',
    'requirement_deleted',
    'comment_added'
  ) NOT NULL,
  description LONGTEXT,
  related_model VARCHAR(100),
  related_id VARCHAR(36),
  ip_address VARCHAR(45),
  user_agent VARCHAR(500),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_action_type (action_type),
  INDEX idx_created_at (created_at),
  INDEX idx_related_model_id (related_model, related_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: comments
-- Description: Admin remarks and comments on uploads
-- ============================================================
CREATE TABLE IF NOT EXISTS comments (
  id VARCHAR(36) NOT NULL,
  upload_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  content LONGTEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  FOREIGN KEY (upload_id) REFERENCES uploads(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_upload_id (upload_id),
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================
-- Users search and filtering
CREATE INDEX idx_users_email_role ON users(email, role);
CREATE INDEX idx_users_department ON users(department);

-- Requirements filtering
CREATE INDEX idx_requirements_status_deadline ON requirements(status, deadline);
CREATE INDEX idx_requirements_created_by_status ON requirements(created_by, status);
CREATE INDEX idx_requirements_assigned_to ON requirements(assigned_to);

-- Uploads tracking
CREATE INDEX idx_uploads_requirement_user ON uploads(requirement_id, user_id);
CREATE INDEX idx_uploads_status_date ON uploads(status, submission_date);

-- Activity logs queries
CREATE INDEX idx_activity_user_action ON activity_logs(user_id, action_type);

-- ============================================================
-- FOREIGN KEY CONSTRAINTS CHECK
-- ============================================================
-- Enable foreign key checks (should be enabled by default)
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- END OF SCHEMA
-- ============================================================
-- Total Tables: 6
-- - users (user accounts)
-- - requirements (document requirements)
-- - uploads (file submissions)
-- - notifications (user notifications)
-- - activity_logs (audit trail)
-- - comments (admin remarks)
--
-- All tables use:
-- - UUID (36-char string) for primary keys
-- - InnoDB engine for transactions and FK support
-- - utf8mb4 charset for international character support
-- - Proper indexing for query performance
-- - Timestamp fields for audit purposes
-- ============================================================
