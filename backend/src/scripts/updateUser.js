// backend/src/scripts/updateUser.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// ✅ Your actual MongoDB Atlas connection string
const MONGODB_URI = 'mongodb://jurisflow:jurisflow1234@ac-6qryidx-shard-00-00.4dr1jmr.mongodb.net:27017,ac-6qryidx-shard-00-01.4dr1jmr.mongodb.net:27017,ac-6qryidx-shard-00-02.4dr1jmr.mongodb.net:27017/?ssl=true&replicaSet=atlas-g9wzt2-shard-0&authSource=admin&appName=Cluster0';

const updateUser = async () => {
  try {
    console.log('📦 Connecting to MongoDB Atlas...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB Atlas');

    // Get the User model
    const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }), 'users');

    console.log('📦 Updating user: aqsasaher5995@gmail.com');

    const result = await User.updateOne(
      { email: "aqsasaher5995@gmail.com" },
      {
        $set: {
          notificationSettings: {
            emailNotifications: true,
            pushNotifications: true,
            caseUpdates: true,
            hearingReminders: true,
            weeklyReports: false
          },
          themeSettings: {
            theme: "dark",
            fontSize: "medium",
            compactMode: false
          },
          language: "en"
        }
      }
    );

    console.log(`✅ Updated ${result.modifiedCount} user`);
    console.log(`📊 Matched ${result.matchedCount} user`);

    // Verify the update
    const user = await User.findOne({ email: "aqsasaher5995@gmail.com" }).select('notificationSettings themeSettings language email');
    console.log('📋 Updated user:', user);

    await mongoose.disconnect();
    console.log('✅ Done!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating user:', error);
    process.exit(1);
  }
};

updateUser();