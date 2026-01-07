const express = require('express');
const router = express.Router();
const gradeController = require('../controllers/gradeController');

// Định nghĩa các route liên quan đến grading

// Trang tạo grade mới (GET)
router.get('/create', gradeController.showCreateForm);

// Trang chấm điểm (GET)
router.get('/', gradeController.showGradesList);

// Trang báo cáo (GET)
router.get('/report', gradeController.showReportPage);

// Tính và tạo điểm mới (POST)
router.post('/create', gradeController.createGrade);

// Export PDF for a specific grade/lecturer
router.get('/export/:id', gradeController.exportGradeToPDF);

// Hiển thị form edit grade
router.get('/edit/:id', gradeController.showEditForm);

// Cập nhật grade
router.post('/edit/:id', gradeController.updateGrade);

// Xóa grade
router.post('/delete/:id', gradeController.deleteGrade);

module.exports = router;