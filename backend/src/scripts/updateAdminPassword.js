// backend/src/scripts/updateAdminPassword.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

dotenv.config();

const updateAdminPassword = async () => {
  try {
    console.log('📡 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const password = 'admin123';
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    console.log('🔑 New hash for "admin123":', hash);

    const result = await User.findOneAndUpdate(
      { email: 'admin@jurisflow.com' },
      { $set: { password: hash } },
      { new: true }
    );

    if (result) {
      console.log('✅ Password updated successfully!');
      console.log('👤 User:', result.email);
      console.log('🔑 New Password: admin123');
      
      // Verify
      const match = await bcrypt.compare(password, result.password);
      console.log('🧪 Password test:', match ? '✅ SUCCESS!' : '❌ FAILED!');
    } else {
      console.log('❌ Admin user not found');
    }

    await mongoose.disconnect();
    console.log('✅ Disconnected');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

updateAdminPassword();