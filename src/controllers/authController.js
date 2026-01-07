const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// Render login page
exports.getLogin = (req, res) => {
  res.render('auth/login', {
    title: 'Đăng nhập',
    error: req.flash('error'),
    success: req.flash('success')
  });
};

// Handle login
exports.postLogin = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      req.flash('error', 'Vui lòng nhập đầy đủ thông tin');
      return res.redirect('/auth/login');
    }

    // Find user by username or email
    const user = await User.findOne({ 
      $or: [{ username: username }, { email: username }] 
    });
    
    if (!user) {
      req.flash('error', 'Tên đăng nhập hoặc mật khẩu không đúng');
      return res.redirect('/auth/login');
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      req.flash('error', 'Tên đăng nhập hoặc mật khẩu không đúng');
      return res.redirect('/auth/login');
    }

    // Create session
    req.session.userId = user._id;
    req.session.userRole = user.role;
    req.session.userName = user.name;
    req.session.user = {
      _id: user._id,
      username: user.username,
      email: user.email,
      name: user.name,
      role: user.role
    };

    req.flash('success', `Xin chào ${user.name}!`);

    // Redirect based on role
    if (user.role === 'admin') {
      res.redirect('/admin/dashboard');
    } else if (user.role === 'lecturer') {
      res.redirect('/lecturer/dashboard');
    } else {
      res.redirect('/');
    }
  } catch (error) {
    console.error('❌ Login error:', error);
    req.flash('error', 'Đã có lỗi xảy ra khi đăng nhập');
    res.redirect('/auth/login');
  }
};

// Handle logout
exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
    }
    res.redirect('/auth/login');
  });
};

// Render register page
exports.getRegister = (req, res) => {
  res.render('auth/register', {
    title: 'Đăng ký',
    error: req.flash('error'),
    success: req.flash('success')
  });
};

// Handle registration
exports.postRegister = async (req, res) => {
  try {
    const { username, name, email, password, confirmPassword } = req.body;

    // Validate input
    if (!username || !name || !email || !password || !confirmPassword) {
      req.flash('error', 'Vui lòng nhập đầy đủ thông tin');
      return res.redirect('/auth/register');
    }

    // Validate password length
    if (password.length < 6) {
      req.flash('error', 'Mật khẩu phải có ít nhất 6 ký tự');
      return res.redirect('/auth/register');
    }

    if (password !== confirmPassword) {
      req.flash('error', 'Mật khẩu xác nhận không khớp');
      return res.redirect('/auth/register');
    }

    // Check if username exists
    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      req.flash('error', 'Tên đăng nhập đã được sử dụng');
      return res.redirect('/auth/register');
    }

    // Check if email exists
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      req.flash('error', 'Email đã được sử dụng');
      return res.redirect('/auth/register');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = new User({
      username,
      name,
      email,
      password: hashedPassword,
      role: 'lecturer'
    });

    await newUser.save();

    console.log('✅ Đăng ký thành công:', username);
    req.flash('success', 'Đăng ký thành công! Vui lòng đăng nhập');
    res.redirect('/auth/login');
  } catch (error) {
    console.error('❌ Registration error:', error);
    if (error.code === 11000) {
      req.flash('error', 'Tên đăng nhập hoặc email đã tồn tại');
    } else {
      req.flash('error', 'Đã có lỗi xảy ra: ' + error.message);
    }
    res.redirect('/auth/register');
  }
};

// Render forgot password page
exports.getForgotPassword = (req, res) => {
  res.render('auth/forgot-password', {
    title: 'Quên mật khẩu',
    error: req.flash('error'),
    success: req.flash('success')
  });
};

// Handle forgot password
exports.postForgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      req.flash('error', 'Email không tồn tại trong hệ thống');
      return res.redirect('/auth/forgot-password');
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
    
    // Save token to user (expires in 15 minutes)
    user.resetPasswordToken = resetTokenHash;
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000; // 15 minutes
    await user.save();

    // Create reset URL
    const resetUrl = `http://localhost:3000/auth/reset-password/${resetToken}`;
    
    console.log('🔑 Reset password link:', resetUrl);
    console.log('📧 Gửi link này cho user:', email);
    
    // For development: Show link in console
    // In production, send email with resetUrl
    req.flash('success', `Link đặt lại mật khẩu: ${resetUrl} (Có hiệu lực trong 15 phút)`);
    res.redirect('/auth/login');
  } catch (error) {
    console.error('Forgot password error:', error);
    req.flash('error', 'Đã có lỗi xảy ra');
    res.redirect('/auth/forgot-password');
  }
};

// Render reset password page
exports.getResetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    
    // Hash the token from URL
    const resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
    
    // Find user with valid token
    const user = await User.findOne({
      resetPasswordToken: resetTokenHash,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      req.flash('error', 'Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn');
      return res.redirect('/auth/forgot-password');
    }

    res.render('auth/reset-password', {
      title: 'Đặt lại mật khẩu',
      token: token,
      error: req.flash('error'),
      success: req.flash('success')
    });
  } catch (error) {
    console.error('Get reset password error:', error);
    req.flash('error', 'Đã có lỗi xảy ra');
    res.redirect('/auth/forgot-password');
  }
};

// Handle reset password
exports.postResetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password, confirmPassword } = req.body;

    // Validate input
    if (!password || !confirmPassword) {
      req.flash('error', 'Vui lòng nhập đầy đủ thông tin');
      return res.redirect(`/auth/reset-password/${token}`);
    }

    // Validate password length
    if (password.length < 6) {
      req.flash('error', 'Mật khẩu phải có ít nhất 6 ký tự');
      return res.redirect(`/auth/reset-password/${token}`);
    }

    // Validate password match
    if (password !== confirmPassword) {
      req.flash('error', 'Mật khẩu xác nhận không khớp');
      return res.redirect(`/auth/reset-password/${token}`);
    }

    // Hash the token from URL
    const resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
    
    // Find user with valid token
    const user = await User.findOne({
      resetPasswordToken: resetTokenHash,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      req.flash('error', 'Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn');
      return res.redirect('/auth/forgot-password');
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Update user password and clear reset token
    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    console.log('✅ Đặt lại mật khẩu thành công cho:', user.email);
    req.flash('success', 'Đặt lại mật khẩu thành công! Vui lòng đăng nhập');
    res.redirect('/auth/login');
  } catch (error) {
    console.error('Reset password error:', error);
    req.flash('error', 'Đã có lỗi xảy ra');
    res.redirect(`/auth/reset-password/${req.params.token}`);
  }
};