const express = require('express');
const router = express.Router();
const lecturerController = require('../controllers/lecturerController');

// Định nghĩa các route liên quan đến giảng viên

// Trang tạo giảng viên mới (GET)
router.get('/create', lecturerController.showCreateForm);

// Lấy danh sách tất cả giảng viên
router.get('/', lecturerController.getAllLecturers);

// Trang sửa giảng viên (GET)
router.get('/edit/:id', lecturerController.showEditForm);

// Tạo giảng viên mới (POST)
router.post('/create', lecturerController.createLecturer);

// Cập nhật thông tin giảng viên (POST)
router.post('/edit/:id', lecturerController.updateLecturer);

// Xóa giảng viên (POST)
router.post('/delete/:id', lecturerController.deleteLecturer);

// Lấy thông tin chi tiết của một giảng viên (GET)
router.get('/:id', lecturerController.getLecturerById);

// API Routes (không dùng cho web)
router.put('/:id', lecturerController.updateLecturerAPI);
router.delete('/:id', lecturerController.deleteLecturerAPI);

module.exports = router;