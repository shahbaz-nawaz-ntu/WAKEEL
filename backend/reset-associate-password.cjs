// backend/reset-associate-password.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

async function resetAssociatePassword() {
  try {
    console.log('📡 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    const collection = db.collection('users');

    const newHash = await bcrypt.hash('associate123', 10);
    console.log('🔑 New hash generated');

    const result = await collection.updateOne(
      { email: 'associate@test.com' },
      { $set: { password: newHash } }
    );

    console.log('Updated:', result.modifiedCount > 0 ? '✅ SUCCESS' : '❌ FAILED');

    // Verify
    const user = await collection.findOne({ email: 'associate@test.com' });
    const match = await bcrypt.compare('associate123', user.password);
    console.log('Verification:', match ? '✅ SUCCESS - You can now login!' : '❌ FAILED');
    console.log('📧 Email: associate@test.com');
    console.log('🔑 Password: associate123');

    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

resetAssociatePassword();