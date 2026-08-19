// backend/src/scripts/createAdminUser.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

dotenv.config();

const createAdminUser = async () => {
  try {
    console.log('📡 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Check if user already exists
    const existingUser = await User.findOne({ email: 'admin@jurisflow.com' });
    
    if (existingUser) {
      console.log('⚠️ Admin user already exists!');
      console.log('📧 Email:', existingUser.email);
      console.log('👤 Role:', existingUser.role);
      
      // If exists but not admin, update role
      if (existingUser.role !== 'admin') {
        existingUser.role = 'admin';
        await existingUser.save();
        console.log('✅ Role updated to admin');
      }
      
      console.log('🔑 You can login with the existing password');
      await mongoose.disconnect();
      process.exit(0);
    }

    // Create new admin user
    console.log('📝 Creating new admin user...');
    
    const password = 'admin123';
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    const user = new User({
      name: 'Admin',
      email: 'admin@jurisflow.com',
      password: hash,
      role: 'admin',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    await user.save();
    
    console.log('✅ Admin user created successfully!');
    console.log('📧 Email: admin@jurisflow.com');
    console.log('🔑 Password: admin123');
    console.log('👤 Role: admin');
    
    // Verify password
    const match = await bcrypt.compare(password, user.password);
    console.log('🧪 Password verification:', match ? '✅ SUCCESS!' : '❌ FAILED!');

    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

createAdminUser();