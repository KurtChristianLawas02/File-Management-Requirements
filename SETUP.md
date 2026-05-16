# File Management System - Installation & Setup Guide

## Complete Step-by-Step Setup

### Phase 1: Prerequisites

1. **Install Node.js**
   - Download from https://nodejs.org/ (v14 or higher)
   - Verify installation: `node --version` and `npm --version`

2. **Install MySQL**
   - Download from https://www.mysql.com/downloads/mysql/
   - Or use XAMPP (which includes MySQL)
   - Create a new database (optional, will be created by init-db.js)

3. **Code Editor**
   - VS Code, WebStorm, or any text editor

### Phase 2: Backend Setup

```bash
# 1. Navigate to backend
cd file-management-system/backend

# 2. Install dependencies
npm install

# 3. Create environment file
cp .env.example .env

# 4. Edit .env with your settings
# Update: DB_HOST, DB_USER, DB_PASSWORD, DB_NAME
# Update: JWT_SECRET, SMTP settings (optional)
```

**Database Configuration in .env:**
```
DB_HOST=localhost (or 127.0.0.1)
DB_USER=root
DB_PASSWORD=  (leave empty for XAMPP default)
DB_NAME=file_management_system
DB_PORT=3306
```

**Initialize Database:**
```bash
npm run init-db
```

This will:
- Create all required tables
- Create default admin account
- Display admin credentials

**Start Backend Server:**
```bash
npm run dev
```

Expected output:
```
✓ Database connection established
✓ Models synchronized
✓ Server running on http://localhost:5000
```

### Phase 3: Frontend Setup

```bash
# 1. Navigate to frontend
cd file-management-system/frontend

# 2. Install dependencies
npm install

# 3. Create environment file
cp .env.example .env

# 4. Verify .env
# Ensure REACT_APP_API_URL=http://localhost:5000/api
```

**Start Frontend Server:**
```bash
npm start
```

Expected output:
- Browser opens to http://localhost:3000
- You see the login page

### Phase 4: First Login

1. **Go to Login Page**: http://localhost:3000

2. **Login with Default Admin Account**
   - Email: `admin@filemanagement.com`
   - Password: `Admin@123`

3. **You should see:**
   - Admin Dashboard
   - Statistics cards
   - Pending reviews section

### Phase 5: Testing the System

#### Test 1: Create a New User (Registration)
1. Click on Register link from login page
2. Fill in user information
3. Create account
4. Login with new user account
5. You should see User Dashboard

#### Test 2: Create a Requirement (Admin)
1. Login as admin
2. Go to Requirements section
3. Create new requirement:
   - Title: "Tax Return Documents"
   - Description: "Submit your 2024 tax returns"
   - Deadline: Select future date
   - Priority: Required
   - File Types: pdf, docx
4. Click Create

#### Test 3: User Uploads File
1. Logout and login as regular user
2. Go to My Requirements
3. You'll see the requirement created by admin
4. Click Upload button
5. Drag-and-drop or select a PDF/DOCX file
6. Click Upload

#### Test 4: Admin Reviews and Approves
1. Logout and login as admin
2. Go to Uploads section
3. Find the uploaded file
4. Click Review
5. Add remarks (optional)
6. Click Approve

#### Test 5: User Sees Approval
1. Logout and login as regular user
2. Check Dashboard
3. You should see the requirement marked as Completed
4. Completion percentage should update

### Phase 6: Troubleshooting

**Problem: Cannot connect to database**
```
Solution:
1. Ensure MySQL is running (check XAMPP Control Panel)
2. Verify DB credentials in .env match your MySQL setup
3. Check MySQL port (default 3306)
```

**Problem: npm install fails**
```
Solution:
1. Clear npm cache: npm cache clean --force
2. Delete node_modules and package-lock.json
3. Run npm install again
```

**Problem: API calls fail (CORS error)**
```
Solution:
1. Ensure backend is running on port 5000
2. Check REACT_APP_API_URL in frontend .env
3. Restart both servers
```

**Problem: File upload fails**
```
Solution:
1. Check file is within size limit (default 10MB)
2. Verify file type is allowed
3. Ensure uploads folder exists and has write permissions
```

**Problem: Login unsuccessful**
```
Solution:
1. Clear browser cookies and localStorage
2. Ensure backend is running
3. Check JWT_SECRET in backend .env
4. Run init-db.js again to recreate admin account
```

### Phase 7: Production Deployment

**For Deployment:**

1. **Backend**
   ```bash
   # Build
   npm run build
   
   # Environment
   set NODE_ENV=production
   
   # Start
   npm start
   ```

2. **Frontend**
   ```bash
   # Build
   npm run build
   
   # Deploy build/ folder to web hosting
   ```

3. **Configuration**
   - Update database to production database
   - Change JWT_SECRET to strong value
   - Configure email settings
   - Update REACT_APP_API_URL to production backend

### Phase 8: File Structure After Setup

```
file-management-system/
├── backend/
│   ├── node_modules/          # Installed packages
│   ├── uploads/               # Uploaded files (created)
│   ├── .env                   # Environment variables (created)
│   ├── package-lock.json      # Created after npm install
│   └── ...
│
├── frontend/
│   ├── node_modules/          # Installed packages
│   ├── build/                 # Production build (created)
│   ├── .env                   # Environment variables (created)
│   ├── package-lock.json      # Created after npm install
│   └── ...
│
└── README.md
```

### Phase 9: Running the System

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

**Access Application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api
- Login: http://localhost:3000/login

### Phase 10: Default Credentials

**Admin Account:**
- Email: `admin@filemanagement.com`
- Password: `Admin@123`
- ⚠️ Change password after first login!

**Test User Account:**
- Create via Registration page
- Any email/password combination

### Helpful Commands

**Backend:**
```bash
npm run dev          # Start with auto-reload
npm run start        # Start normally
npm run init-db      # Initialize database
```

**Frontend:**
```bash
npm start            # Start dev server
npm run build        # Build for production
npm test             # Run tests
```

**Database (MySQL CLI):**
```bash
mysql -u root                    # Connect to MySQL
use file_management_system;      # Select database
show tables;                     # List tables
desc users;                      # Describe table
```

### Quick Reference

| Task | Command |
|------|---------|
| Install backend deps | `cd backend && npm install` |
| Install frontend deps | `cd frontend && npm install` |
| Initialize database | `cd backend && npm run init-db` |
| Start backend | `cd backend && npm run dev` |
| Start frontend | `cd frontend && npm start` |
| Clear npm cache | `npm cache clean --force` |
| Stop server | `Ctrl + C` |

### Support

If you encounter issues:
1. Check that all prerequisites are installed
2. Verify all environment variables are correct
3. Ensure both MySQL and Node.js are running
4. Check console output for error messages
5. Review logs in backend/uploads folder

---

**Now you have a fully functional File Management System!** 🎉

Start by logging in with the admin account and explore all features.
