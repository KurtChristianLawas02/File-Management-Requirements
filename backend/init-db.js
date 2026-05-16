const sequelize = require('./config/database');
const { User } = require('./models');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function initializeDatabase() {
  try {
    console.log('🔄 Connecting to database...');
    await sequelize.authenticate();
    console.log('✓ Database connection successful');

    console.log('🔄 Syncing models...');
    await sequelize.sync({ alter: true });
    console.log('✓ Models synchronized');

    // Check if admin exists
    const adminExists = await User.findOne({ where: { role: 'admin' } });

    if (!adminExists) {
      console.log('🔄 Creating default admin user...');

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('Admin@123', salt);

      await User.create({
        first_name: 'Admin',
        last_name: 'User',
        email: process.env.ADMIN_EMAIL || 'admin@filemanagement.com',
        password: hashedPassword,
        phone: '+1234567890',
        department: 'Administration',
        role: 'admin',
        is_active: true
      });

      console.log('✓ Default admin user created');
      console.log('  Email: ' + (process.env.ADMIN_EMAIL || 'admin@filemanagement.com'));
      console.log('  Password: Admin@123');
      console.log('  ⚠️  Please change the password after first login!');
    }

    console.log('\n✓ Database initialization completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('✗ Error during initialization:', error);
    process.exit(1);
  }
}

initializeDatabase();
