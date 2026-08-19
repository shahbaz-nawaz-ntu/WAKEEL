// backend/src/routes/associateRoutes.js
import express from 'express';
import User from '../models/User.js';
import { authenticateToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET all associates
router.get('/', authenticateToken, isAdmin, async (req, res) => {
  console.log('🔥🔥🔥 GET /api/associates route hit! 🔥🔥🔥');
  try {
    console.log('📋 Fetching associates...');
    const associates = await User.find({ role: 'associate' })
      .select('-password')
      .sort({ createdAt: -1 });
    
    console.log(`✅ Found ${associates.length} associates`);
    res.json({
      success: true,
      data: associates,
    });
  } catch (error) {
    console.error('❌ Error fetching associates:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// POST create associate
router.post('/', authenticateToken, isAdmin, async (req, res) => {
  console.log('🔥🔥🔥 POST /api/associates route hit! 🔥🔥🔥');
  try {
    const { name, email, password, department, phone, status } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Name, email and password are required',
      });
    }
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'Email already exists',
      });
    }
    
    const associate = new User({
      name,
      email,
      password,
      role: 'associate',
      department: department || '',
      phone: phone || '',
      status: status || 'active',
    });
    
    await associate.save();
    
    const associateData = associate.toObject();
    delete associateData.password;
    
    res.status(201).json({
      success: true,
      data: associateData,
      message: 'Associate created successfully',
    });
  } catch (error) {
    console.error('❌ Error creating associate:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// PUT update associate
router.put('/:id', authenticateToken, isAdmin, async (req, res) => {
  console.log('🔥🔥🔥 PUT /api/associates/:id route hit! 🔥🔥🔥');
  try {
    const { name, email, department, phone, status, password } = req.body;
    const associate = await User.findById(req.params.id);
    
    if (!associate || associate.role !== 'associate') {
      return res.status(404).json({
        success: false,
        error: 'Associate not found',
      });
    }
    
    if (email && email !== associate.email) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: 'Email already exists',
        });
      }
    }
    
    associate.name = name || associate.name;
    associate.email = email || associate.email;
    associate.department = department || associate.department;
    associate.phone = phone || associate.phone;
    associate.status = status || associate.status;
    if (password) associate.password = password;
    
    await associate.save();
    const associateData = associate.toObject();
    delete associateData.password;
    
    res.json({
      success: true,
      data: associateData,
      message: 'Associate updated successfully',
    });
  } catch (error) {
    console.error('❌ Error updating associate:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// DELETE associate
router.delete('/:id', authenticateToken, isAdmin, async (req, res) => {
  console.log('🔥🔥🔥 DELETE /api/associates/:id route hit! 🔥🔥🔥');
  try {
    const associate = await User.findById(req.params.id);
    if (!associate || associate.role !== 'associate') {
      return res.status(404).json({
        success: false,
        error: 'Associate not found',
      });
    }
    
    await associate.deleteOne();
    res.json({
      success: true,
      message: 'Associate deleted successfully',
    });
  } catch (error) {
    console.error('❌ Error deleting associate:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;