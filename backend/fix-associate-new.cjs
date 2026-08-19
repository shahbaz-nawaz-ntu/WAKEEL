// backend/fix-associate-new.cjs
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function fixPassword() {
  try {
    console.log('📡 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    const collection = db.collection('users');

    // Generate hash with explicit salt rounds
    const salt = await bcrypt.genSalt(12);
    const hash = await bcrypt.hash('associate123', salt);
    console.log('🔑 New hash generated with salt rounds: 12');
    console.log('🔑 Hash:', hash);

    const result = await collection.updateOne(
      { email: 'associate@test.com' },
      { $set: { password: hash } }
    );
    console.log('Updated:', result.modifiedCount > 0 ? '✅ SUCCESS' : '❌ FAILED');

    // Test the password directly
    const user = await collection.findOne({ email: 'associate@test.com' });
    console.log('📧 Email:', user?.email);
    console.log('🔑 Stored hash:', user?.password);
    
    // Test using the same bcrypt instance
    const match = await bcrypt.compare('associate123', user.password);
    console.log('🔑 Verification result:', match ? '✅ SUCCESS - Password works!' : '❌ FAILED');

    // Also test with the password directly using the user model method if available
    try {
      const User = require('./src/models/User.js');
      const userModel = await User.findOne({ email: 'associate@test.com' }).select('+password');
      if (userModel) {
        const modelMatch = await userModel.matchPassword('associate123');
        console.log('🔑 Model verification:', modelMatch ? '✅ SUCCESS' : '❌ FAILED');
      }
    } catch (err) {
      console.log('⚠️ Model verification skipped:', err.message);
    }

    if (match) {
      console.log('📧 Email: associate@test.com');
      console.log('🔑 Password: associate123');
      console.log('✅ You can now login!');
    } else {
      console.log('❌ Password verification failed. Please try the next option.');
    }

    await mongoose.disconnect();
    console.log('✅ Disconnected');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

fixPassword();