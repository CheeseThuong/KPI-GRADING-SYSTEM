const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAuthenticated, isAdmin } = require('../middleware/auth');

// Apply authentication middleware to all admin routes
router.use(isAuthenticated);
router.use(isAdmin);

// Dashboard
router.get('/dashboard', adminController.getDashboard);

// Lecturer management
router.get('/lecturers', adminController.getLecturers);
router.get('/lecturers/add', adminController.getAddLecturer);
router.post('/lecturers/add', adminController.postAddLecturer);
router.get('/lecturers/edit/:id', adminController.getEditLecturer);
router.post('/lecturers/edit/:id', adminController.postEditLecturer);
router.post('/lecturers/delete/:id', adminController.deleteLecturer);

// KPI management
router.get('/kpis', adminController.getKPIs);
router.get('/kpis/add', adminController.getAddKPI);
router.post('/kpis/add', adminController.postAddKPI);
router.get('/kpis/edit/:id', adminController.getEditKPI);
router.post('/kpis/edit/:id', adminController.postEditKPI);
router.post('/kpis/delete/:id', adminController.deleteKPI);

// Grade management
router.get('/grades', adminController.getGrades);
router.get('/grades/:id', adminController.getGradeDetail);

// Reports
router.get('/reports', adminController.getReports);

// Settings
router.get('/settings', adminController.getSettings);
router.post('/settings', adminController.postSettings);

// Bug Reports
router.get('/bug-reports', adminController.getBugReports);
router.post('/bug-reports/:id/status', adminController.updateBugReportStatus);
router.post('/bug-reports/:id/delete', adminController.deleteBugReport);

module.exports = router;
