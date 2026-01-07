const User = require('../models/User');

// Check if user is authenticated
exports.isAuthenticated = async (req, res, next) => {
  if (req.session && req.session.userId) {
    try {
      const user = await User.findById(req.session.userId);
      if (user) {
        req.session.user = user;
        return next();
      }
    } catch (error) {
      console.error('Authentication error:', error);
    }
  }
  
  req.flash('error', 'Vui lòng đăng nhập');
  res.redirect('/auth/login');
};

// Check if user is admin
exports.isAdmin = (req, res, next) => {
  if (req.session && req.session.userRole === 'admin') {
    return next();
  }
  
  req.flash('error', 'Bạn không có quyền truy cập');
  res.redirect('/');
};

// Check if user is lecturer
exports.isLecturer = (req, res, next) => {
  if (req.session && req.session.userRole === 'lecturer') {
    return next();
  }
  
  req.flash('error', 'Bạn không có quyền truy cập');
  res.redirect('/');
};

// Check if user is admin or lecturer
exports.isAdminOrLecturer = (req, res, next) => {
  if (req.session && (req.session.userRole === 'admin' || req.session.userRole === 'lecturer')) {
    return next();
  }
  
  req.flash('error', 'Bạn không có quyền truy cập');
  res.redirect('/');
};