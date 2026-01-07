const express = require('express');
const path = require('path');
const flash = require('connect-flash');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const morgan = require('morgan');
const methodOverride = require('method-override');
const cookieParser = require('cookie-parser');

const app = express();

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));

// Middleware
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, '../public')));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'kpi-grading-system-secret-key-2025',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI || 'mongodb://localhost:27017/kpi_tbd_project',
    touchAfter: 24 * 3600 // lazy session update
  }),
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 * 7 // 7 days
  }
}));

// Flash messages
app.use(flash());

// Global variables middleware
app.use((req, res, next) => {
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  res.locals.user = req.session.user || null;
  next();
});

// Routes
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const lecturerRoutes = require('./routes/lecturerRoutes');
const kpiRoutes = require('./routes/kpiRoutes');
const gradeRoutes = require('./routes/gradeRoutes');

app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);
app.use('/lecturers', lecturerRoutes);
app.use('/kpis', kpiRoutes);
app.use('/grades', gradeRoutes);

// Bug Report API
const BugReport = require('./models/BugReport');
app.post('/api/report-bug', async (req, res) => {
  try {
    const { name, email, title, description, priority } = req.body;
    
    const bugReport = new BugReport({
      name,
      email,
      title,
      description,
      priority
    });
    
    await bugReport.save();
    
    res.json({ success: true, message: 'Báo cáo lỗi đã được gửi thành công!' });
  } catch (error) {
    console.error('Error saving bug report:', error);
    res.status(500).json({ success: false, message: 'Có lỗi xảy ra khi lưu báo cáo' });
  }
});

// Home route
app.get('/', (req, res) => {
  if (req.session.userId) {
    if (req.session.userRole === 'admin') {
      return res.redirect('/admin/dashboard');
    } else if (req.session.userRole === 'lecturer') {
      return res.redirect('/lecturer/dashboard');
    }
  }
  res.redirect('/auth/login');
});

// 404 handler
app.use((req, res) => {
  res.status(404).send('404 - Page Not Found');
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('500 - Server Error');
});

module.exports = app;