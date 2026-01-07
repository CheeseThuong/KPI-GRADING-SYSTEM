// kpi-grading-system/kpi-grading-system/src/controllers/kpiController.js

const KPI = require('../models/KPI'); // Import mô hình KPI
const Lecturer = require('../models/Lecturer'); // Import mô hình Lecturer
const { logActivity } = require('../utils/activityLogger');

// Hiển thị form tạo KPI mới
exports.showCreateForm = async (req, res) => {
    try {
        const lecturers = await Lecturer.find().sort({ name: 1 }); // Lấy tất cả giảng viên, sắp xếp theo tên
        res.render('kpis/create', {
            title: 'Tạo KPI mới',
            lecturers: lecturers,
            error: null
        });
    } catch (error) {
        res.status(500).send('Có lỗi xảy ra khi tải trang');
    }
};

// Hàm tạo mới KPI
exports.createKPI = async (req, res) => {
    try {
        const { lecturer_name, teaching_hours, research_papers } = req.body; // Lấy dữ liệu từ yêu cầu
        const total_score = teaching_hours * 0.5 + research_papers * 1.5; // Tính tổng điểm

        const newKPI = new KPI({ lecturer_name, teaching_hours, research_papers, total_score }); // Tạo đối tượng KPI mới
        await newKPI.save(); // Lưu vào cơ sở dữ liệu

        // Log activity
        await logActivity({
            action: 'create',
            entityType: 'kpi',
            entityId: newKPI._id,
            description: `Tạo KPI mới cho giảng viên: ${lecturer_name}`,
            userId: req.session?.user?._id,
            userName: req.session?.user?.name || 'Admin'
        });

        req.flash('success', 'KPI đã được tạo thành công');
        res.redirect('/kpis');
    } catch (error) {
        res.render('kpis/create', {
            title: 'Tạo KPI mới',
            error: error.message
        });
    }
};

// Hàm lấy danh sách KPI
exports.getKPIs = async (req, res) => {
    try {
        const kpis = await KPI.find(); // Lấy tất cả KPI từ cơ sở dữ liệu
        res.render('kpis/index', {
            title: 'Danh sách KPI',
            kpis: kpis
        });
    } catch (error) {
        res.status(500).send('Có lỗi xảy ra khi lấy danh sách KPI');
    }
};

// Hàm lấy KPI theo ID
exports.getKPIById = async (req, res) => {
    try {
        const kpi = await KPI.findById(req.params.id); // Tìm KPI theo ID
        if (!kpi) {
            return res.status(404).json({ message: 'KPI not found' }); // Nếu không tìm thấy
        }
        res.status(200).json(kpi); // Phản hồi KPI
    } catch (error) {
        res.status(500).json({ message: 'Error fetching KPI', error }); // Phản hồi lỗi
    }
};

// Hiển thị form đánh giá KPI
exports.showEvaluateForm = async (req, res) => {
    try {
        const kpiId = req.params.id;
        const kpi = await KPI.findById(kpiId);
        
        if (!kpi) {
            req.flash('error', 'Không tìm thấy KPI');
            return res.redirect('/kpis');
        }

        const lecturers = await Lecturer.find();
        
        res.render('kpis/evaluate', {
            title: 'Đánh giá KPI',
            kpi: kpi,
            lecturers: lecturers,
            error: null
        });
    } catch (error) {
        console.error('Error showing evaluate form:', error);
        req.flash('error', 'Có lỗi xảy ra');
        res.redirect('/kpis');
    }
};

// Xử lý đánh giá KPI
exports.evaluateKPI = async (req, res) => {
    try {
        const kpiId = req.params.id;
        const { teaching_hours, research_papers } = req.body;
        
        const hours = parseFloat(teaching_hours) || 0;
        const papers = parseFloat(research_papers) || 0;
        const total_score = (hours * 0.5) + (papers * 1.5);

        await KPI.findByIdAndUpdate(kpiId, {
            teaching_hours: hours,
            research_papers: papers,
            total_score: total_score
        });

        req.flash('success', 'Đã đánh giá KPI thành công');
        res.redirect('/kpis');
    } catch (error) {
        console.error('Error evaluating KPI:', error);
        req.flash('error', 'Có lỗi xảy ra khi đánh giá');
        res.redirect('/kpis');
    }
};

// Hiển thị form edit KPI
exports.showEditForm = async (req, res) => {
    try {
        const kpiId = req.params.id;
        const kpi = await KPI.findById(kpiId);
        
        if (!kpi) {
            req.flash('error', 'Không tìm thấy KPI');
            return res.redirect('/kpis');
        }

        const lecturers = await Lecturer.find();
        
        res.render('kpis/edit', {
            title: 'Chỉnh sửa KPI',
            kpi: kpi,
            lecturers: lecturers,
            error: null
        });
    } catch (error) {
        console.error('Error showing edit form:', error);
        req.flash('error', 'Có lỗi xảy ra');
        res.redirect('/kpis');
    }
};

// Cập nhật KPI
exports.updateKPI = async (req, res) => {
    try {
        const kpiId = req.params.id;
        const { lecturer_name, teaching_hours, research_papers } = req.body;
        
        const hours = parseFloat(teaching_hours) || 0;
        const papers = parseFloat(research_papers) || 0;
        const total_score = (hours * 0.5) + (papers * 1.5);

        await KPI.findByIdAndUpdate(kpiId, {
            lecturer_name: lecturer_name,
            teaching_hours: hours,
            research_papers: papers,
            total_score: total_score
        });

        req.flash('success', 'Đã cập nhật KPI thành công');
        res.redirect('/kpis');
    } catch (error) {
        console.error('Error updating KPI:', error);
        req.flash('error', 'Có lỗi xảy ra khi cập nhật');
        res.redirect('/kpis');
    }
};

// Xóa KPI
exports.deleteKPI = async (req, res) => {
    try {
        const kpiId = req.params.id;
        await KPI.findByIdAndDelete(kpiId);
        
        req.flash('success', 'Đã xóa KPI thành công');
        res.redirect('/kpis');
    } catch (error) {
        console.error('Error deleting KPI:', error);
        req.flash('error', 'Có lỗi xảy ra khi xóa');
        res.redirect('/kpis');
    }
};