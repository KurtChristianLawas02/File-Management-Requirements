# File Management System - Complete Documentation

A modern, secure File Management System built with React, Node.js, and MySQL. This system manages document requirements, file uploads, completion tracking, and status monitoring with two user roles: Admin and User.

## 🎯 Features Overview

### Admin Features
- ✅ Create, edit, and delete requirements/documents
- ✅ Set requirement title, description, deadline, file types, and priority
- ✅ View all uploaded files from users
- ✅ Approve, reject, or request file re-uploads
- ✅ Add remarks/comments for uploads
- ✅ Track completion progress per user
- ✅ Search and filter users by status
- ✅ Download uploaded files
- ✅ View upload history with timestamps
- ✅ Receive notifications for file uploads
- ✅ Manage user accounts
- ✅ Admin dashboard with analytics

### User Features
- ✅ Register and login securely
- ✅ View all assigned requirements
- ✅ Upload attachments for requirements
- ✅ View upload status (Pending, Approved, Rejected, Completed)
- ✅ Re-upload files if rejected
- ✅ View admin comments/remarks
- ✅ Track completion percentage with progress bar
- ✅ Receive notifications for:
  - New requirements
  - Approved files
  - Rejected files
  - Upcoming deadlines
- ✅ User dashboard with completion status

## 🏗️ Project Structure

```
file-management-system/
├── backend/                          # Node.js + Express Backend
│   ├── config/                       # Configuration files
│   │   ├── database.js              # Database connection
│   │   └── multer.js                # File upload config
│   ├── controllers/                  # Request handlers
│   │   ├── authController.js
│   │   ├── uploadController.js
│   │   ├── requirementController.js
│   │   └── dashboardController.js
│   ├── middleware/                   # Custom middleware
│   │   ├── auth.js                  # JWT authentication
│   │   └── errorHandler.js
│   ├── models/                       # Database models
│   │   ├── User.js
│   │   ├── Requirement.js
│   │   ├── Upload.js
│   │   ├── Notification.js
│   │   ├── ActivityLog.js
│   │   ├── Comment.js
│   │   └── index.js
│   ├── routes/                       # API routes
│   │   ├── authRoutes.js
│   │   ├── uploadRoutes.js
│   │   ├── requirementRoutes.js
│   │   └── dashboardRoutes.js
│   ├── services/                     # Business logic
│   │   ├── authService.js
│   │   ├── uploadService.js
│   │   └── requirementService.js
│   ├── utils/                        # Utility functions
│   │   ├── constants.js
│   │   ├── validators.js
│   │   └── emailService.js
│   ├── uploads/                      # Uploaded files storage
│   ├── .env.example                 # Environment variables template
│   ├── init-db.js                   # Database initialization
│   ├── server.js                    # Main server file
│   ├── package.json
│   └── README.md
│
├── frontend/                         # React Frontend
│   ├── public/                       # Static files
│   │   └── index.html
│   ├── src/
│   │   ├── components/              # Reusable components
│   │   │   ├── Header.js
│   │   │   ├── Sidebar.js
│   │   │   ├── Modal.js
│   │   │   ├── Input.js
│   │   │   ├── FileUploadModal.js
│   │   │   ├── ProgressBar.js
│   │   │   ├── StatCard.js
│   │   │   ├── Pagination.js
│   │   │   ├── Toast.js
│   │   │   └── ProtectedRoute.js
│   │   ├── pages/                   # Page components
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── AdminDashboard.js
│   │   │   ├── UserDashboard.js
│   │   │   ├── UserRequirements.js
│   │   │   └── UserUploads.js
│   │   ├── services/                # API services
│   │   │   ├── api.js              # Axios instance
│   │   │   └── apiService.js        # API methods
│   │   ├── context/                 # React Context
│   │   │   └── AuthContext.js
│   │   ├── hooks/                   # Custom hooks
│   │   │   └── useAuth.js
│   │   ├── styles/                  # CSS files
│   │   │   └── index.css
│   │   ├── App.js                  # Main component
│   │   └── index.js                # Entry point
│   ├── .env.example
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── README.md
│
└── README.md                         # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

### Backend Setup

1. **Navigate to backend folder**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and configure:
   - Database credentials
   - JWT secret
   - `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` for login verification
   - `SUPABASE_SERVICE_ROLE_KEY` from Supabase project API keys to create Auth users from the admin dashboard. Keep this secret only in the backend `.env`.
   - Email settings (optional)

4. **Initialize database**
   ```bash
   npm run init-db
   ```
   This creates:
   - All required tables
   - Default admin account:
     - Email: `admin@filemanagement.com`
     - Password: `Admin@123`

5. **Start server**
   ```bash
   npm run dev
   ```
   Server runs on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend folder**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   ```bash
   cp .env.example .env
   ```
   Set `REACT_APP_API_URL`, `REACT_APP_SUPABASE_URL`, and `REACT_APP_SUPABASE_PUBLISHABLE_KEY`.
   Admins can add accounts from the admin dashboard; the backend creates a confirmed Supabase
   Auth user and matching MySQL profile. Existing active MySQL profiles with the same email are
   reused, preserving their role. Never put the backend service-role key in the frontend.

4. **Start development server**
   ```bash
   npm start
   ```
   Application opens on `http://localhost:3000`

## 📊 Database Schema

### users
- User information and authentication
- Role-based access (admin/user)
- Profile information

### requirements
- Document requirements created by admins
- Title, description, deadline
- File type restrictions and size limits
- Priority levels (required, optional, urgent)

### uploads
- Uploaded files with status tracking
- File metadata (name, size, type, path)
- Approval/rejection tracking
- Admin remarks

### notifications
- User notifications
- Types: new_requirement, file_approved, file_rejected, deadline_reminder, file_uploaded, upload_requested

### activity_logs
- Audit trail of all system actions
- User actions, timestamps, IP addresses

### comments
- Admin remarks on file uploads
- Track feedback and communication

## 🔐 Security Features

- **Password Hashing**: bcryptjs for secure password storage
- **JWT Authentication**: Token-based API authentication
- **File Validation**: Type and size restrictions
- **CORS Protection**: Prevents unauthorized cross-origin requests
- **Input Validation**: Server-side validation of all inputs
- **Error Handling**: Detailed error messages without exposing system info
- **Secure File Storage**: Files stored outside web root
- **Rate Limiting**: Ready for implementation
- **Role-Based Access**: Admin and User role enforcement

## 🎨 UI/UX Features

- **Modern Design**: Clean, professional interface
- **Responsive Layout**: Mobile-friendly on all devices
- **Dark/Light Mode Ready**: Base styling supports themes
- **Drag-and-Drop Upload**: Intuitive file upload
- **Real-time Notifications**: Toast notifications for actions
- **Progress Tracking**: Visual progress bars
- **Smooth Animations**: CSS transitions and effects
- **Consistent Design System**: Tailwind CSS utility classes
- **Accessible Components**: WCAG compliant design

## 📱 API Endpoints

### Authentication
```
POST   /api/auth/register          - Register new user
POST   /api/auth/login             - Login user
PUT    /api/auth/change-password   - Change password
POST   /api/auth/reset-password    - Reset password (admin)
```

### Requirements
```
GET    /api/requirements                 - Get all requirements
GET    /api/requirements/my-requirements - Get user's requirements
POST   /api/requirements                 - Create requirement (admin)
GET    /api/requirements/:id             - Get requirement details
PUT    /api/requirements/:id             - Update requirement (admin)
DELETE /api/requirements/:id             - Delete requirement (admin)
GET    /api/requirements/stats/all       - Get stats (admin)
```

### Uploads
```
POST   /api/uploads/upload                        - Upload file
GET    /api/uploads/my-uploads                   - Get user's uploads
GET    /api/uploads/requirement/:id              - Get uploads by requirement (admin)
PUT    /api/uploads/:id/approve                  - Approve upload (admin)
PUT    /api/uploads/:id/reject                   - Reject upload (admin)
GET    /api/uploads/download/:id                 - Download file
DELETE /api/uploads/:id                          - Delete upload (admin)
GET    /api/uploads/stats/all                    - Get stats (admin)
GET    /api/uploads/history/:id                  - Get upload history
```

### Dashboard
```
GET    /api/dashboard/admin             - Admin dashboard data
GET    /api/dashboard/user              - User dashboard data
GET    /api/dashboard/completion/all    - User completion status (admin)
```

## 🔄 Workflow

1. **Admin Creates Requirement**
   - Admin creates a new document requirement
   - Sets deadline, file types, priority
   - Automatically notified users are assigned

2. **User Receives Notification**
   - User receives in-app and email notification
   - Sees requirement in their dashboard
   - Views deadline and requirements

3. **User Uploads File**
   - User uploads file via drag-and-drop or file selector
   - File validated for type and size
   - Upload marked as "submitted"
   - Admin receives notification

4. **Admin Reviews File**
   - Admin reviews uploaded file
   - Can approve or reject
   - Can add remarks/comments

5. **If Approved**
   - File marked as "approved"
   - User receives approval notification
   - Requirement marked as completed

6. **If Rejected**
   - File marked as "rejected"
   - User receives rejection notification with reason
   - User can re-upload corrected file

7. **Tracking Progress**
   - Dashboard shows overall completion
   - Admin can view completion status per user
   - Activity logs track all actions

## 📧 Email Notifications

The system sends emails for:
- User registration/welcome
- New requirement assignment
- File approval
- File rejection with reason
- Deadline reminders
- Upload confirmation

## 🛠️ Environment Variables

### Backend (.env)
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=file_management_system
DB_PORT=3306

JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d

PORT=5000
NODE_ENV=development

MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=pdf,docx,jpg,jpeg,png,doc
UPLOAD_DIR=./uploads

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
EMAIL_FROM=noreply@filemanagement.com

APP_URL=http://localhost:3000
ADMIN_EMAIL=admin@filemanagement.com
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_APP_NAME=File Management System
```

## 📈 Advanced Features (Extensible)

- **Multi-file Upload**: Support for multiple files per requirement
- **PDF Preview**: View PDF files before download
- **Export Reports**: Generate PDF/Excel reports
- **Expiration Deadlines**: Auto-expire old submissions
- **Archive System**: Archive old submissions
- **Audit Trail**: Complete activity logging
- **Email Reminders**: Automated deadline reminders
- **User Profiles**: User profile management
- **Search & Filter**: Advanced search capabilities
- **Analytics Dashboard**: Detailed analytics
- **WebSocket Notifications**: Real-time notifications (to implement)

## 🐛 Troubleshooting

### Database Connection Error
- Verify MySQL is running
- Check credentials in .env
- Ensure database exists

### CORS Error
- Backend CORS already enabled
- Check frontend API URL in .env

### JWT Authentication Error
- Clear browser localStorage
- Login again
- Check JWT_SECRET in backend

### File Upload Failed
- Check file size limit
- Verify file type is allowed
- Check uploads folder has write permissions

## 📝 License

This project is provided as-is for educational and commercial use.

## 🤝 Support

For issues, questions, or feature requests, please contact the development team.

## 🎓 Learning Resources

This project demonstrates:
- RESTful API design
- JWT authentication
- Role-based access control
- Database modeling with Sequelize
- React hooks and context API
- File upload handling
- Email notifications
- Error handling and validation
- Responsive web design
- Secure password hashing

---

**Created**: May 2026  
**Version**: 1.0.0  
**Status**: Production Ready
