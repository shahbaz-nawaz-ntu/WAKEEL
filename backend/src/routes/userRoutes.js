// backend/src/routes/userRoutes.js - Settings Routes
import express from 'express';
import { protect } from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

// ============================================
// USER SETTINGS ROUTES (Protected)
// ============================================

// ✅ Get all settings
router.get('/settings', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('notificationSettings themeSettings language');
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.json({ 
      success: true, 
      data: {
        notifications: user.notificationSettings || {
          emailNotifications: true,
          pushNotifications: true,
          caseUpdates: true,
          hearingReminders: true,
          weeklyReports: false,
        },
        theme: user.themeSettings || {
          theme: 'dark',
          fontSize: 'medium',
          compactMode: false,
        },
        language: user.language || 'en',
      }
    });
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// ✅ Save all settings
router.put('/settings', protect, async (req, res) => {
  try {
    const { notifications, theme, language } = req.body;
    
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    if (notifications) {
      user.notificationSettings = {
        emailNotifications: notifications.emailNotifications !== undefined ? notifications.emailNotifications : user.notificationSettings?.emailNotifications,
        pushNotifications: notifications.pushNotifications !== undefined ? notifications.pushNotifications : user.notificationSettings?.pushNotifications,
        caseUpdates: notifications.caseUpdates !== undefined ? notifications.caseUpdates : user.notificationSettings?.caseUpdates,
        hearingReminders: notifications.hearingReminders !== undefined ? notifications.hearingReminders : user.notificationSettings?.hearingReminders,
        weeklyReports: notifications.weeklyReports !== undefined ? notifications.weeklyReports : user.notificationSettings?.weeklyReports,
      };
    }

    if (theme) {
      user.themeSettings = {
        theme: theme.theme || user.themeSettings?.theme || 'dark',
        fontSize: theme.fontSize || user.themeSettings?.fontSize || 'medium',
        compactMode: theme.compactMode !== undefined ? theme.compactMode : user.themeSettings?.compactMode || false,
      };
    }

    if (language) {
      user.language = language;
    }

    user.updatedAt = Date.now();
    await user.save();

    res.json({ 
      success: true, 
      message: 'All settings updated successfully',
      data: {
        notifications: user.notificationSettings,
        theme: user.themeSettings,
        language: user.language,
      }
    });
  } catch (error) {
    console.error('Error saving settings:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// ✅ Update notification settings
router.put('/notification-settings', protect, async (req, res) => {
  try {
    const { emailNotifications, pushNotifications, caseUpdates, hearingReminders, weeklyReports } = req.body;
    
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    user.notificationSettings = {
      emailNotifications: emailNotifications !== undefined ? emailNotifications : user.notificationSettings?.emailNotifications,
      pushNotifications: pushNotifications !== undefined ? pushNotifications : user.notificationSettings?.pushNotifications,
      caseUpdates: caseUpdates !== undefined ? caseUpdates : user.notificationSettings?.caseUpdates,
      hearingReminders: hearingReminders !== undefined ? hearingReminders : user.notificationSettings?.hearingReminders,
      weeklyReports: weeklyReports !== undefined ? weeklyReports : user.notificationSettings?.weeklyReports,
    };

    user.updatedAt = Date.now();
    await user.save();

    res.json({ 
      success: true, 
      message: 'Notification settings updated',
      data: user.notificationSettings 
    });
  } catch (error) {
    console.error('Error updating notification settings:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// ✅ Update theme settings
router.put('/theme-settings', protect, async (req, res) => {
  try {
    const { theme, fontSize, compactMode } = req.body;
    
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    user.themeSettings = {
      theme: theme || user.themeSettings?.theme || 'dark',
      fontSize: fontSize || user.themeSettings?.fontSize || 'medium',
      compactMode: compactMode !== undefined ? compactMode : user.themeSettings?.compactMode || false,
    };

    user.updatedAt = Date.now();
    await user.save();

    res.json({ 
      success: true, 
      message: 'Theme settings updated',
      data: user.themeSettings 
    });
  } catch (error) {
    console.error('Error updating theme settings:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// ✅ Update language
router.put('/language', protect, async (req, res) => {
  try {
    const { language } = req.body;
    
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    user.language = language || 'en';
    user.updatedAt = Date.now();
    await user.save();

    res.json({ 
      success: true, 
      message: 'Language updated',
      data: { language: user.language } 
    });
  } catch (error) {
    console.error('Error updating language:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// ✅ Update avatar
router.post('/avatar', protect, async (req, res) => {
  try {
    const { avatar } = req.body;
    
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    user.avatar = avatar;
    user.updatedAt = Date.now();
    await user.save();

    res.json({ 
      success: true, 
      message: 'Avatar updated successfully',
      data: { avatar: user.avatar } 
    });
  } catch (error) {
    console.error('Error updating avatar:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

export default router;