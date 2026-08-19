// backend/src/scripts/setAdminRole.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

dotenv.config();

const setAdminRole = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/jurisflow');
    console.log('✅ Connected to MongoDB');

    const result = await User.updateOne(
      { email: 'admin@jurisflow.com' },
      { $set: { role: 'admin' } }
    );

    console.log(`✅ Updated ${result.modifiedCount} user(s)`);

    // Verify
    const admin = await User.findOne({ email: 'admin@jurisflow.com' });
    console.log('👤 Admin user:', admin?.email, 'Role:', admin?.role);

    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

setAdminRole();