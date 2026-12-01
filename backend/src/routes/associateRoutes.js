// backend/src/routes/associateRoutes.js
import express from 'express';
import User from '../models/User.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

const formatAssociate = (doc) => {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  delete obj.password;
  return {
    ...obj,
    id: obj._id ? obj._id.toString() : obj.id,
    status: obj.status || (obj.isActive === false ? 'inactive' : 'active'),
  };
};

const isAssociateRole = (user) => ['associate', 'attorney'].includes((user?.role || '').toLowerCase());

// GET all associates
router.get('/', authenticateToken, async (req, res) => {
  try {
    if (isAssociateRole(req.user)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied',
      });
    }

    const associates = await User.find({ role: 'associate' })
      .select('-password')
      .sort({ createdAt: -1 });

    const formatted = associates.map(formatAssociate);

    res.json({
      success: true,
      count: formatted.length,
      data: formatted,
    });
  } catch (error) {
    console.error('❌ Error fetching associates:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// GET single associate
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    if (isAssociateRole(req.user)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied',
      });
    }

    const associate = await User.findOne({
      _id: req.params.id,
      role: 'associate',
    }).select('-password');

    if (!associate) {
      return res.status(404).json({
        success: false,
        error: 'Associate not found',
      });
    }

    res.json({
      success: true,
      data: formatAssociate(associate),
    });
  } catch (error) {
    console.error('❌ Error fetching associate:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// POST create new associate
router.post('/', authenticateToken, async (req, res) => {
  try {
    if (isAssociateRole(req.user)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied',
      });
    }

    const {
      name,
      email,
      password,
      phone,
      status,
      city,
      state,
      zipCode,
      country,
      address,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Associate name is required',
      });
    }

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Email is required',
      });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'An account with this email already exists',
      });
    }

    // Generate associate ID (ASC-0001, ASC-0002, ...)
    const lastAssociate = await User.findOne({
      role: 'associate',
      associateId: { $regex: /^ASC-\d+$/ },
    })
      .sort({ associateId: -1 })
      .select('associateId');

    let nextNumber = 1;
    if (lastAssociate?.associateId) {
      const match = lastAssociate.associateId.match(/ASC-(\d+)/);
      if (match) {
        nextNumber = parseInt(match[1], 10) + 1;
      }
    }
    const associateId = `ASC-${String(nextNumber).padStart(4, '0')}`;

    const associateStatus = ['active', 'inactive', 'archived'].includes(status)
      ? status
      : 'active';

    const newAssociate = await User.create({
      associateId,
      name: name.trim(),
      email: normalizedEmail,
      password,
      phone: phone || '',
      role: 'associate',
      status: associateStatus,
      isActive: associateStatus === 'active',
      city: city || '',
      state: state || '',
      zipCode: zipCode || '',
      country: country || '',
      address: address || '',
      createdBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      data: formatAssociate(newAssociate),
    });
  } catch (error) {
    console.error('❌ Error creating associate:', error);

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'An associate with this email or ID already exists',
      });
    }

    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// PATCH / PUT update associate
const handleUpdateAssociate = async (req, res) => {
  try {
    if (isAssociateRole(req.user)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied',
      });
    }

    const { id } = req.params;
    if (!id || id === 'undefined' || id === 'null' || id.length < 10) {
      return res.status(400).json({
        success: false,
        error: 'Invalid associate ID format',
      });
    }

    const associate = await User.findOne({ _id: id, role: 'associate' });
    if (!associate) {
      return res.status(404).json({
        success: false,
        error: 'Associate not found',
      });
    }

    const {
      name,
      email,
      password,
      phone,
      status,
      city,
      state,
      zipCode,
      country,
      address,
    } = req.body;

    if (name !== undefined && name.trim()) {
      associate.name = name.trim();
    }

    if (email !== undefined && email.trim()) {
      const normalizedEmail = email.trim().toLowerCase();
      if (normalizedEmail !== associate.email) {
        const duplicate = await User.findOne({
          email: normalizedEmail,
          _id: { $ne: associate._id },
        });
        if (duplicate) {
          return res.status(400).json({
            success: false,
            error: 'An account with this email already exists',
          });
        }
        associate.email = normalizedEmail;
      }
    }

    if (password && password.trim()) {
      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          error: 'Password must be at least 6 characters',
        });
      }
      associate.password = password;
    }

    if (phone !== undefined) associate.phone = phone;
    if (status !== undefined && ['active', 'inactive', 'archived'].includes(status)) {
      associate.status = status;
      associate.isActive = status === 'active';
    }
    if (city !== undefined) associate.city = city;
    if (state !== undefined) associate.state = state;
    if (zipCode !== undefined) associate.zipCode = zipCode;
    if (country !== undefined) associate.country = country;
    if (address !== undefined) associate.address = address;

    associate.updatedAt = new Date();
    await associate.save();

    res.json({
      success: true,
      data: formatAssociate(associate),
      message: 'Associate updated successfully',
    });
  } catch (error) {
    console.error('❌ Error updating associate:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to update associate',
    });
  }
};

router.patch('/:id', authenticateToken, handleUpdateAssociate);
router.put('/:id', authenticateToken, handleUpdateAssociate);

// DELETE associate
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    if (isAssociateRole(req.user)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied',
      });
    }

    const deleted = await User.findOneAndDelete({
      _id: req.params.id,
      role: 'associate',
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Associate not found',
      });
    }

    res.json({
      success: true,
      data: { id: req.params.id },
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
