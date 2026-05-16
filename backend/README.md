# File Management System - Backend Documentation

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Setup Environment Variables**
   ```bash
   cp .env.example .env
   ```
   Update `.env` with your database credentials and other configuration.

3. **Initialize Database**
   ```bash
   npm run init-db
   ```
   This will create database tables and a default admin account.
   - Default Admin Email: `admin@filemanagement.com`
   - Default Admin Password: `Admin@123` (Change after login!)

4. **Start Development Server**
   ```bash
   npm run dev
   ```
   Server will run on `http://localhost:5000`

### API Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/reset-password` - Reset password (admin only)

#### Requirements
- `GET /api/requirements` - Get all requirements
- `GET /api/requirements/my-requirements` - Get user's requirements
- `POST /api/requirements` - Create requirement (admin only)
- `GET /api/requirements/:requirementId` - Get requirement details
- `PUT /api/requirements/:requirementId` - Update requirement (admin only)
- `DELETE /api/requirements/:requirementId` - Delete requirement (admin only)

#### Uploads
- `POST /api/uploads/upload` - Upload file
- `GET /api/uploads/my-uploads` - Get user's uploads
- `GET /api/uploads/requirement/:requirementId` - Get uploads by requirement (admin)
- `PUT /api/uploads/:uploadId/approve` - Approve upload (admin)
- `PUT /api/uploads/:uploadId/reject` - Reject upload (admin)
- `GET /api/uploads/download/:uploadId` - Download file
- `DELETE /api/uploads/:uploadId` - Delete upload (admin)

#### Dashboard
- `GET /api/dashboard/admin` - Get admin dashboard data
- `GET /api/dashboard/user` - Get user dashboard data
- `GET /api/dashboard/completion/all` - Get all users' completion status (admin)

### Project Structure

```
backend/
├── config/           # Database and configuration files
├── controllers/      # Request handlers
├── middleware/       # Custom middleware (auth, error handling)
├── models/          # Database models
├── routes/          # API routes
├── services/        # Business logic
├── uploads/         # Uploaded files storage
├── utils/           # Utility functions (validators, email, constants)
├── server.js        # Main application file
└── init-db.js       # Database initialization script
```

### Features

- **Authentication**: JWT-based secure authentication
- **File Management**: Upload, approve, reject, and track files
- **Requirements**: Create and manage document requirements
- **Role-based Access**: Admin and User roles
- **Notifications**: In-app notifications for file actions
- **Activity Logs**: Track all user actions
- **Dashboard**: Analytics and status overview
- **Email Notifications**: Send emails for important actions

### Security Features

- Password hashing with bcryptjs
- JWT token-based authentication
- File type validation
- File size limits
- CORS protection
- Input validation and sanitization
- Secure file storage

### Database Schema

#### users
- User information and authentication details

#### requirements
- Document requirements created by admins

#### uploads
- Uploaded files with status tracking

#### notifications
- User notifications

#### activity_logs
- Audit trail of all system actions

#### comments
- Admin remarks on file uploads

### Error Handling

The API returns consistent error responses:
```json
{
  "message": "Error description",
  "errors": [] // Field-specific errors if applicable
}
```

### Development

For development, the server includes:
- Hot-reload with nodemon
- Detailed logging
- Error stack traces

### Production Deployment

Before deploying to production:
1. Set `NODE_ENV=production`
2. Change `JWT_SECRET` to a strong value
3. Configure email settings properly
4. Set up secure database backups
5. Enable HTTPS
6. Configure CORS for frontend domain

## Support

For issues or questions, please contact the development team.
