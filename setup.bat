@echo off
REM File Management System - Complete Setup Script (Windows)

echo ==========================================
echo File Management System - Setup Script
echo ==========================================
echo.

REM Check if Node.js is installed
echo Checking prerequisites...
node --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Error: Node.js is not installed
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js is installed
echo.

REM Setup Backend
echo ==========================================
echo Setting up Backend...
echo ==========================================

cd backend

echo Installing backend dependencies...
call npm install

if not exist .env (
    echo Creating .env file...
    copy .env.example .env
    echo .env created - please update database configuration
) else (
    echo .env file already exists
)

echo Creating uploads directory...
if not exist uploads mkdir uploads

echo Initializing database...
call npm run init-db

cd ..

REM Setup Frontend
echo.
echo ==========================================
echo Setting up Frontend...
echo ==========================================

cd frontend

echo Installing frontend dependencies...
call npm install

if not exist .env (
    echo Creating .env file...
    copy .env.example .env
    echo .env created
) else (
    echo .env file already exists
)

cd ..

REM Summary
echo.
echo ==========================================
echo Setup Complete!
echo ==========================================
echo.
echo Next steps:
echo.
echo 1. Update backend\.env with your database credentials
echo 2. Start backend:  cd backend && npm run dev
echo 3. Start frontend: cd frontend && npm start
echo.
echo Admin Login:
echo   Email: admin@filemanagement.com
echo   Password: Admin@123
echo.
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:5000
echo.

pause
