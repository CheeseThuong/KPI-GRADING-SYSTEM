const User = require('../models/User');
const KPI = require('../models/KPI');
const Grade = require('../models/Grade');
const Lecturer = require('../models/Lecturer');
const ActivityLog = require('../models/ActivityLog');
const BugReport = require('../models/BugReport');
const { getRelativeTime, getBadgeStyle } = require('../utils/activityLogger');

// Dashboard
exports.getDashboard = async (req, res) => {
  try {
    // Query từ Lecturer model thay vì User model
    const totalLecturers = await Lecturer.countDocuments();
    const totalKPIs = await KPI.countDocuments();
    const totalGrades = await Grade.countDocuments();

    // Lấy hoạt động gần đây (10 hoạt động mới nhất)
    const recentActivities = await ActivityLog.getRecentActivities(10);

    console.log('📊 Dashboard stats:', {
      totalLecturers,
      totalKPIs,
      totalGrades,
      recentActivitiesCount: recentActivities.length
    });

    res.render('dashboard', {
      title: 'Admin Dashboard',
      user: req.session.user,
      totalLecturers,
      totalKPIs,
      totalGrades,
      recentActivities,
      getRelativeTime,
      getBadgeStyle
    });
  } catch (error) {
    console.error('❌ Dashboard error:', error);
    res.status(500).send('Server error');
  }
};

// Lecturer management
exports.getLecturers = async (req, res) => {
  try {
    const lecturers = await User.find({ role: 'lecturer' }).sort({ createdAt: -1 });
    
    res.render('lecturers/index', {
      title: 'Quản lý giảng viên',
      user: req.session.user,
      lecturers,
      success: req.flash('success'),
      error: req.flash('error')
    });
  } catch (error) {
    console.error('Get lecturers error:', error);
    res.status(500).send('Server error');
  }
};

exports.getAddLecturer = (req, res) => {
  res.render('lecturers/create', {
    title: 'Thêm giảng viên',
    user: req.session.user,
    error: req.flash('error')
  });
};

exports.postAddLecturer = async (req, res) => {
  try {
    const { name, email, password, department, position } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      req.flash('error', 'Email đã tồn tại');
      return res.redirect('/admin/lecturers/add');
    }

    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash(password, 10);

    const newLecturer = new User({
      name,
      email,
      password: hashedPassword,
      role: 'lecturer',
      department,
      position
    });

    await newLecturer.save();

    req.flash('success', 'Thêm giảng viên thành công');
    res.redirect('/admin/lecturers');
  } catch (error) {
    console.error('Add lecturer error:', error);
    req.flash('error', 'Đã có lỗi xảy ra');
    res.redirect('/admin/lecturers/add');
  }
};

exports.getEditLecturer = async (req, res) => {
  try {
    const lecturer = await User.findById(req.params.id);
    
    if (!lecturer) {
      req.flash('error', 'Không tìm thấy giảng viên');
      return res.redirect('/admin/lecturers');
    }

    res.render('lecturers/edit', {
      title: 'Sửa thông tin giảng viên',
      user: req.session.user,
      lecturer,
      error: req.flash('error')
    });
  } catch (error) {
    console.error('Get edit lecturer error:', error);
    res.status(500).send('Server error');
  }
};

exports.postEditLecturer = async (req, res) => {
  try {
    const { name, email, department, position } = req.body;

    await User.findByIdAndUpdate(req.params.id, {
      name,
      email,
      department,
      position
    });

    req.flash('success', 'Cập nhật thành công');
    res.redirect('/admin/lecturers');
  } catch (error) {
    console.error('Edit lecturer error:', error);
    req.flash('error', 'Đã có lỗi xảy ra');
    res.redirect(`/admin/lecturers/edit/${req.params.id}`);
  }
};

exports.deleteLecturer = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    req.flash('success', 'Xóa giảng viên thành công');
    res.redirect('/admin/lecturers');
  } catch (error) {
    console.error('Delete lecturer error:', error);
    req.flash('error', 'Đã có lỗi xảy ra');
    res.redirect('/admin/lecturers');
  }
};

// KPI management
exports.getKPIs = async (req, res) => {
  try {
    const kpis = await KPI.find().sort({ createdAt: -1 });
    
    res.render('kpis/index', {
      title: 'Quản lý KPI',
      user: req.session.user,
      kpis,
      success: req.flash('success'),
      error: req.flash('error')
    });
  } catch (error) {
    console.error('Get KPIs error:', error);
    res.status(500).send('Server error');
  }
};

exports.getAddKPI = (req, res) => {
  res.render('kpis/create', {
    title: 'Thêm KPI',
    user: req.session.user,
    error: req.flash('error')
  });
};

exports.postAddKPI = async (req, res) => {
  try {
    const { name, description, category, maxScore, weight } = req.body;

    const newKPI = new KPI({
      name,
      description,
      category,
      maxScore: parseFloat(maxScore),
      weight: parseFloat(weight)
    });

    await newKPI.save();

    req.flash('success', 'Thêm KPI thành công');
    res.redirect('/admin/kpis');
  } catch (error) {
    console.error('Add KPI error:', error);
    req.flash('error', 'Đã có lỗi xảy ra');
    res.redirect('/admin/kpis/add');
  }
};

exports.getEditKPI = async (req, res) => {
  try {
    const kpi = await KPI.findById(req.params.id);
    
    if (!kpi) {
      req.flash('error', 'Không tìm thấy KPI');
      return res.redirect('/admin/kpis');
    }

    res.render('kpis/edit', {
      title: 'Sửa KPI',
      user: req.session.user,
      kpi,
      error: req.flash('error')
    });
  } catch (error) {
    console.error('Get edit KPI error:', error);
    res.status(500).send('Server error');
  }
};

exports.postEditKPI = async (req, res) => {
  try {
    const { name, description, category, maxScore, weight } = req.body;

    await KPI.findByIdAndUpdate(req.params.id, {
      name,
      description,
      category,
      maxScore: parseFloat(maxScore),
      weight: parseFloat(weight)
    });

    req.flash('success', 'Cập nhật KPI thành công');
    res.redirect('/admin/kpis');
  } catch (error) {
    console.error('Edit KPI error:', error);
    req.flash('error', 'Đã có lỗi xảy ra');
    res.redirect(`/admin/kpis/edit/${req.params.id}`);
  }
};

exports.deleteKPI = async (req, res) => {
  try {
    await KPI.findByIdAndDelete(req.params.id);
    req.flash('success', 'Xóa KPI thành công');
    res.redirect('/admin/kpis');
  } catch (error) {
    console.error('Delete KPI error:', error);
    req.flash('error', 'Đã có lỗi xảy ra');
    res.redirect('/admin/kpis');
  }
};

// Grade management
exports.getGrades = async (req, res) => {
  try {
    const grades = await Grade.find()
      .populate('lecturer', 'name email')
      .populate('kpi', 'name category')
      .sort({ createdAt: -1 });
    
    res.render('grades/index', {
      title: 'Quản lý đánh giá',
      user: req.session.user,
      grades,
      success: req.flash('success'),
      error: req.flash('error')
    });
  } catch (error) {
    console.error('Get grades error:', error);
    res.status(500).send('Server error');
  }
};

exports.getGradeDetail = async (req, res) => {
  try {
    const grade = await Grade.findById(req.params.id)
      .populate('lecturer', 'name email department')
      .populate('kpi', 'name description category maxScore weight');
    
    if (!grade) {
      req.flash('error', 'Không tìm thấy đánh giá');
      return res.redirect('/admin/grades');
    }

    res.render('grades/detail', {
      title: 'Chi tiết đánh giá',
      user: req.session.user,
      grade
    });
  } catch (error) {
    console.error('Get grade detail error:', error);
    res.status(500).send('Server error');
  }
};

// Reports
exports.getReports = async (req, res) => {
  try {
    res.render('grades/report', {
      title: 'Báo cáo',
      user: req.session.user
    });
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).send('Server error');
  }
};

// Settings
exports.getSettings = (req, res) => {
  res.render('admin/settings', {
    title: 'Cài đặt',
    user: req.session.user,
    success: req.flash('success'),
    error: req.flash('error')
  });
};

exports.postSettings = async (req, res) => {
  try {
    // TODO: Implement settings update logic
    req.flash('success', 'Cập nhật cài đặt thành công');
    res.redirect('/admin/settings');
  } catch (error) {
    console.error('Update settings error:', error);
    req.flash('error', 'Đã có lỗi xảy ra');
    res.redirect('/admin/settings');
  }
};

// Bug Reports Management
exports.getBugReports = async (req, res) => {
  try {
    const bugReports = await BugReport.find()
      .sort({ createdAt: -1 })
      .populate('resolvedBy', 'name email');
    
    res.render('admin/bug-reports', {
      title: 'Quản lý Báo cáo Lỗi',
      user: req.session.user,
      bugReports,
      success: req.flash('success'),
      error: req.flash('error')
    });
  } catch (error) {
    console.error('Get bug reports error:', error);
    res.status(500).send('Server error');
  }
};

exports.updateBugReportStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    
    const updateData = { status, notes };
    
    if (status === 'resolved' || status === 'closed') {
      updateData.resolvedBy = req.session.userId;
      updateData.resolvedAt = new Date();
    }
    
    await BugReport.findByIdAndUpdate(id, updateData);
    
    req.flash('success', 'Cập nhật trạng thái báo cáo thành công');
    res.redirect('/admin/bug-reports');
  } catch (error) {
    console.error('Update bug report error:', error);
    req.flash('error', 'Đã có lỗi xảy ra');
    res.redirect('/admin/bug-reports');
  }
};

exports.deleteBugReport = async (req, res) => {
  try {
    const { id } = req.params;
    await BugReport.findByIdAndDelete(id);
    
    req.flash('success', 'Xóa báo cáo lỗi thành công');
    res.redirect('/admin/bug-reports');
  } catch (error) {
    console.error('Delete bug report error:', error);
    req.flash('error', 'Đã có lỗi xảy ra');
    res.redirect('/admin/bug-reports');
  }
};
