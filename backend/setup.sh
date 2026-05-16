#!/bin/bash

# File Management System - Backend Setup Script

echo "📦 Installing backend dependencies..."
npm install

echo -e "\n📝 Creating .env file from template..."
if [ ! -f .env ]; then
  cp .env.example .env
  echo "✓ .env file created. Please update the database and email configuration."
else
  echo "✓ .env file already exists."
fi

echo -e "\n🗂️ Creating uploads directory..."
mkdir -p uploads

echo -e "\n✓ Backend setup completed!"
echo -e "\nNext steps:"
echo "1. Update .env file with your database credentials"
echo "2. Run: npm run init-db (to initialize database and create default admin)"
echo "3. Run: npm run dev (to start development server)"
