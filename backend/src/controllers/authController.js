// backend/src/controllers/authController.js
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import logger from '../utils/logger.js';

// ✅ ALLOWED EMAILS - ONLY for admin/attorney registration
const ALLOWED_EMAILS = [
  'aqsasaher5995@gmail.com',
  'hr.callbackcrew@gmail.com',
  'admin@jurisflow.com'
];

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

// ============================================
// @desc    Register a user
// @route   POST /api/auth/register
// @access  Public
// ============================================
export const register = async (req, res) => {
  try {
    const { name, email, password, role, phone, company } = req.body;

    console.log('📝 ===== REGISTER ATTEMPT =====');
    console.log('📧 Email:', email);
    console.log('👤 Role:', role || 'associate');

    // ✅ FIX: ONLY restrict admin/attorney registration
    // Associates can register with ANY email - NO RESTRICTION
    const userRole = role || 'associate';
    
    if (userRole === 'admin' || userRole === 'attorney') {
      // ✅ ONLY admins/attorneys need authorized emails
      if (!ALLOWED_EMAILS.includes(email.toLowerCase())) {
        console.log('❌ Admin/Attorney registration blocked for:', email);
        return res.status(403).json({
          success: false,
          error: 'Admin/Attorney registration is restricted. Only authorized emails can register.',
        });
      }
      console.log('✅ Admin/Attorney email authorized:', email);
    } else {
      // ✅ Associates can register with ANY email - NO RESTRICTION
      console.log('✅ Associate registration allowed for:', email);
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      console.log('❌ User already exists:', email);
      return res.status(400).json({
        success: false,
        error: 'User already exists with this email',
      });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: userRole,
      phone: phone || '',
      company: company || '',
      isActive: true,  // ✅ Ensure new users are active by default
    });

    const token = generateToken(user._id);

    logger.info(`✅ User registered: ${email} with role: ${userRole}`);

    res.status(201).json({
      success: true,
      token,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        company: user.company,
      },
    });
  } catch (error) {
    console.error('❌ Register error:', error);
    logger.error(`Register error: ${error}`);
    res.status(500).json({ success: false, error: error.message });
  }
};

// ============================================
// @desc    Login a user
// @route   POST /api/auth/login
// @access  Public
// ============================================
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('🔑 ===== LOGIN ATTEMPT =====');
    console.log('📧 Email:', email);
    console.log('🔑 Password provided:', password ? 'Yes (length: ' + password.length + ')' : 'No');

    const user = await User.findOne({ email }).select('+password');
    
    if (!user) {
      console.log('❌ User not found:', email);
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials',
      });
    }

    console.log('👤 User found:', user.email);
    console.log('👤 User role:', user.role);
    console.log('🔑 Stored password hash:', user.password);

    if (!user.isActive) {
      console.log('❌ User account is inactive');
      return res.status(401).json({
        success: false,
        error: 'Account is deactivated. Please contact support.',
      });
    }

    console.log('🔑 Comparing passwords...');
    const isMatch = await user.matchPassword(password);
    console.log('🔑 Password match result:', isMatch);

    if (!isMatch) {
      console.log('❌ Password does NOT match!');
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials',
      });
    }

    console.log('✅ Password matched successfully!');

    user.lastLogin = Date.now();
    await user.save();

    const token = generateToken(user._id);

    logger.info(`✅ User logged in: ${email}`);

    const responseData = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      company: user.company,
      avatar: user.avatar,
    };
    console.log('📤 Sending response:', responseData);

    res.json({
      success: true,
      token,
      data: responseData,
    });
  } catch (error) {
    console.error('❌ Login error:', error);
    logger.error(`Login error: ${error}`);
    res.status(500).json({ success: false, error: error.message });
  }
};

// ============================================
// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
// ============================================
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        company: user.company,
        avatar: user.avatar,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    console.error('❌ GetMe error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// ============================================
// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
// ============================================
export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    const { name, phone, company, avatar, address, role } = req.body;
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (company) user.company = company;
    if (address) user.address = address;
    if (role) user.role = role;
    if (avatar) user.avatar = avatar;
    user.updatedAt = Date.now();

    await user.save();

    res.json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        company: user.company,
        address: user.address,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error('❌ UpdateProfile error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// ============================================
// @desc    Change password
// @route   PUT /api/auth/password
// @access  Private
// ============================================
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user.id).select('+password');
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Current password is incorrect',
      });
    }

    user.password = newPassword;
    user.updatedAt = Date.now();
    await user.save();

    logger.info(`✅ Password changed for user: ${user.email}`);

    res.json({
      success: true,
      message: 'Password updated successfully',
    });
  } catch (error) {
    console.error('❌ ChangePassword error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// ============================================
// @desc    Forgot Password
// @route   POST /api/auth/forgot-password
// @access  Public
// ============================================
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({
        success: false,
        error: 'Please provide an email address',
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'No user found with this email',
      });
    }

    const resetToken = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    console.log(`🔑 Reset token for ${email}: ${resetToken}`);

    res.json({
      success: true,
      message: 'Password reset link sent to your email',
      resetToken,
    });
  } catch (error) {
    console.error('❌ ForgotPassword error:', error);
    logger.error(`Forgot password error: ${error}`);
    res.status(500).json({ success: false, error: error.message });
  }
};

// ============================================
// @desc    Reset Password
// @route   POST /api/auth/reset-password
// @access  Public
// ============================================
export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    
    if (!token || !newPassword) {
      return res.status(400).json({
        success: false,
        error: 'Please provide token and new password',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters',
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired token',
      });
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    user.password = newPassword;
    user.updatedAt = Date.now();
    await user.save();

    logger.info(`✅ Password reset for user: ${user.email}`);

    res.json({
      success: true,
      message: 'Password reset successfully',
    });
  } catch (error) {
    console.error('❌ ResetPassword error:', error);
    logger.error(`Reset password error: ${error}`);
    res.status(500).json({ success: false, error: error.message });
  }
};

// ============================================
// @desc    Social Login Success
// @route   GET /api/auth/social-login-success
// @access  Public
// ============================================
export const socialLoginSuccess = async (req, res) => {
  try {
    console.log('🔍 socialLoginSuccess called');
    console.log('🔍 req.user:', req.user);

    if (!req.user) {
      console.log('❌ No user found');
      return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/login?error=Social login failed`);
    }

    const user = req.user;
    const token = generateToken(user._id);

    user.lastLogin = Date.now();
    await user.save();

    console.log(`✅ Social login success: ${user.email} via ${user.authProvider}`);

    const redirectUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/auth/callback?token=${token}&user=${encodeURIComponent(JSON.stringify({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      authProvider: user.authProvider,
    }))}`;

    console.log('🔍 Redirecting to:', redirectUrl);
    res.redirect(redirectUrl);
  } catch (error) {
    console.error('❌ Social login success error:', error);
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/login?error=Social login failed`);
  }
};

// ============================================
// @desc    Social Login Failure
// @route   GET /api/auth/social-login-failure
// @access  Public
// ============================================
export const socialLoginFailure = (req, res) => {
  console.warn('Social login failed');
  res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/login?error=Social login failed`);
};