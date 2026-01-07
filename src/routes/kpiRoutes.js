const express = require('express');
const router = express.Router();
const kpiController = require('../controllers/kpiController');

// Định nghĩa các route cho KPI

// Trang tạo KPI mới (GET)
router.get('/create', kpiController.showCreateForm);

// Lấy danh sách tất cả các KPI
router.get('/', kpiController.getKPIs);

// Tạo một KPI mới (POST)
router.post('/', kpiController.createKPI);

// Lấy thông tin chi tiết của một KPI theo ID
router.get('/:id', kpiController.getKPIById);

// Hiển thị form đánh giá KPI
router.get('/evaluate/:id', kpiController.showEvaluateForm);

// Xử lý đánh giá KPI
router.post('/evaluate/:id', kpiController.evaluateKPI);

// Hiển thị form edit KPI
router.get('/edit/:id', kpiController.showEditForm);

// Cập nhật KPI
router.post('/edit/:id', kpiController.updateKPI);

// Xóa KPI
router.post('/delete/:id', kpiController.deleteKPI);

module.exports = router;