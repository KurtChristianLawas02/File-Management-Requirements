@echo off
REM File Management System - Backend Setup Script for Windows

echo 📦 Installing backend dependencies...
call npm install

echo.
echo 📝 Creating .env file from template...
if not exist .env (
  copy .env.example .env
  echo ✓ .env file created. Please update the database and email configuration.
) else (
  echo ✓ .env file already exists.
)

echo.
echo 🗂️ Creating uploads directory...
if not exist uploads mkdir uploads

echo.
echo ✓ Backend setup completed!
echo.
echo Next steps:
echo 1. Update .env file with your database credentials
echo 2. Run: npm run init-db (to initialize database and create default admin)
echo 3. Run: npm run dev (to start development server)
pause
