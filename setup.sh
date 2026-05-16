#!/bin/bash

# File Management System - Complete Setup Script (Linux/Mac)

echo "=========================================="
echo "File Management System - Setup Script"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Node.js is installed
echo "🔍 Checking prerequisites..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}✗ Node.js is not installed${NC}"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi
echo -e "${GREEN}✓ Node.js is installed ($(node --version))${NC}"

# Check if MySQL is running (optional)
echo ""
echo "🔍 Checking MySQL..."
if command -v mysql &> /dev/null; then
    echo -e "${GREEN}✓ MySQL client is installed${NC}"
else
    echo -e "${YELLOW}⚠ MySQL client not found (optional)${NC}"
fi

# Setup Backend
echo ""
echo "=========================================="
echo "Setting up Backend..."
echo "=========================================="

cd backend

echo "📦 Installing backend dependencies..."
npm install

if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo -e "${GREEN}✓ .env created - please update database configuration${NC}"
else
    echo -e "${GREEN}✓ .env file already exists${NC}"
fi

echo "🗂️ Creating uploads directory..."
mkdir -p uploads

echo "🗄️ Initializing database..."
npm run init-db

cd ..

# Setup Frontend
echo ""
echo "=========================================="
echo "Setting up Frontend..."
echo "=========================================="

cd frontend

echo "📦 Installing frontend dependencies..."
npm install

if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo -e "${GREEN}✓ .env created${NC}"
else
    echo -e "${GREEN}✓ .env file already exists${NC}"
fi

cd ..

# Summary
echo ""
echo "=========================================="
echo -e "${GREEN}✓ Setup Complete!${NC}"
echo "=========================================="
echo ""
echo "Next steps:"
echo ""
echo "1. Update backend/.env with your database credentials"
echo "2. Start backend:  cd backend && npm run dev"
echo "3. Start frontend: cd frontend && npm start"
echo ""
echo "Admin Login:"
echo "  Email: admin@filemanagement.com"
echo "  Password: Admin@123"
echo ""
echo "Frontend: http://localhost:3000"
echo "Backend:  http://localhost:5000"
echo ""
