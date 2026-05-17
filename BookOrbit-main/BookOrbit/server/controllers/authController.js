const User = require('../models/User');
const { Notification } = require('../models/index');

// Send token response helper
const sendTokenResponse = (user, statusCode, res) => {
  const token = user.generateToken();
  const userObj = user.toObject();
  delete userObj.password;

  res.status(statusCode).json({
    success: true,
    token,
    user: userObj
  });
};

// @desc   Register user
// @route  POST /api/auth/register
// @access Public
exports.register = async (req, res) => {
  const { name, email, password, role } = req.body;

  // Prevent direct admin registration
  const allowedRoles = ['reader', 'publisher'];
  const userRole = allowedRoles.includes(role) ? role : 'reader';

  const user = await User.create({ name, email, password, role: userRole });

  // Welcome notification
  await Notification.create({
    user: user._id,
    type: 'system',
    title: 'Welcome to Book Orbit! 🚀',
    message: `Welcome ${name}! Start exploring thousands of free books.`,
    link: '/explore'
  });

  sendTokenResponse(user, 201, res);
};

// @desc   Login user
// @route  POST /api/auth/login
// @access Public
exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide email and password' });
  }

  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }

  if (!user.isActive) {
    return res.status(401).json({ success: false, message: 'Account has been deactivated' });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }

  // Update last login
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  sendTokenResponse(user, 200, res);
};

// @desc   Get current user
// @route  GET /api/auth/me
// @access Private
exports.getMe = async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('readerInfo.following', 'name avatar publisherInfo.publisherName')
    .populate('publisherInfo.followers', 'name avatar');

  res.json({ success: true, user });
};

// @desc   Update profile
// @route  PUT /api/auth/profile
// @access Private
exports.updateProfile = async (req, res) => {
  const allowedFields = ['name', 'bio', 'website', 'socialLinks'];
  const updates = {};
  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  // Allow publishers to update their publisher info
  if (req.user.role === 'publisher' && req.body.publisherInfo) {
    const { publisherName, description } = req.body.publisherInfo;
    if (publisherName !== undefined) updates['publisherInfo.publisherName'] = publisherName;
    if (description !== undefined) updates['publisherInfo.description'] = description;
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true
  });

  res.json({ success: true, user });
};

// @desc   Change password
// @route  PUT /api/auth/password
// @access Private
exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  const isMatch = await user.comparePassword(currentPassword);

  if (!isMatch) {
    return res.status(400).json({ success: false, message: 'Current password is incorrect' });
  }

  user.password = newPassword;
  await user.save();

  res.json({ success: true, message: 'Password updated successfully' });
};

// @desc   Logout (client-side token removal, invalidate if using blacklist)
// @route  POST /api/auth/logout
// @access Private
exports.logout = async (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
};

const crypto = require('crypto')

// @desc   Forgot password — generate reset token
// @route  POST /api/auth/forgot-password
// @access Public
exports.forgotPassword = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ success: false, message: 'Please provide your email' });

  const user = await User.findOne({ email });
  // Always return success to prevent email enumeration
  if (!user) return res.json({ success: true, message: 'If that email exists, a reset link has been sent.' });

  // Generate token
  const resetToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.resetPasswordExpire = Date.now() + 60 * 60 * 1000; // 1 hour
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${resetToken}`;

  // Send email if nodemailer configured, otherwise log the link
  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    try {
      const nodemailer = require('nodemailer');
      const transporter = nodemailer.createTransporter({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT) || 587,
        secure: false,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
      await transporter.sendMail({
        from: `"Book Orbit" <${process.env.SMTP_USER}>`,
        to: user.email,
        subject: 'Reset your Book Orbit password',
        html: `
          <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px;background:#111128;color:#e2e8f0;border-radius:16px;">
            <h2 style="color:#6366f1;margin-bottom:8px;">Book Orbit</h2>
            <h3 style="margin-bottom:16px;">Password Reset Request</h3>
            <p style="color:#94a3b8;margin-bottom:24px;">Click the button below to reset your password. This link expires in 1 hour.</p>
            <a href="${resetUrl}" style="display:inline-block;background:linear-gradient(135deg,#6366f1,#0ea5e9);color:#fff;padding:14px 32px;border-radius:12px;text-decoration:none;font-weight:600;">Reset Password</a>
            <p style="color:#64748b;font-size:12px;margin-top:24px;">If you didn't request this, ignore this email. Your password won't change.</p>
          </div>
        `,
      });
    } catch (err) {
      console.error('Email send error:', err.message);
      // Clear token if email failed
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });
      return res.status(500).json({ success: false, message: 'Email could not be sent' });
    }
  } else {
    // Dev mode — log the link
    console.log('\n🔑 Password reset link (no SMTP configured):', resetUrl);
  }

  res.json({ success: true, message: 'If that email exists, a reset link has been sent.' });
};

// @desc   Reset password using token
// @route  PUT /api/auth/reset-password/:token
// @access Public
exports.resetPassword = async (req, res) => {
  const { password } = req.body;
  if (!password || password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }

  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() }
  });

  if (!user) return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  sendTokenResponse(user, 200, res);
};
