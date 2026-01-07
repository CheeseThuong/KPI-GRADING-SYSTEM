// src/controllers/lecturerController.js
const Lecturer = require('../models/Lecturer');
const { logActivity } = require('../utils/activityLogger');

// Hiển thị form tạo giảng viên mới
exports.showCreateForm = async (req, res) => {
    try {
        res.render('lecturers/create', {
            title: 'Thêm Giảng viên',
            error: null
        });
    } catch (error) {
        res.status(500).send('Có lỗi xảy ra khi tải trang');
    }
};

// Hàm để tạo một giảng viên mới
exports.createLecturer = async (req, res) => {
    try {
        const { name, email, department, degree, position } = req.body;
        
        // Validate required fields
        if (!name || !email || !department || !position) {
            req.flash('error', 'Vui lòng điền đầy đủ các trường bắt buộc');
            return res.redirect('/lecturers/create');
        }

        // Check if email already exists
        const existingLecturer = await Lecturer.findOne({ email: email.toLowerCase() });
        if (existingLecturer) {
            req.flash('error', 'Email đã tồn tại trong hệ thống');
            return res.redirect('/lecturers/create');
        }

        // Create new lecturer
        const newLecturer = new Lecturer({ 
            name: name.trim(),
            email: email.toLowerCase().trim(),
            department: department.trim(),
            degree: degree ? degree.trim() : '',
            position: position.trim()
        });
        
        await newLecturer.save();
        
        // Log activity
        await logActivity({
            action: 'create',
            entityType: 'lecturer',
            entityId: newLecturer._id,
            description: `Thêm giảng viên mới: ${newLecturer.name}`,
            userId: req.session?.user?._id,
            userName: req.session?.user?.name || 'Admin'
        });
        
        console.log('✅ Created lecturer:', {
            name: newLecturer.name,
            email: newLecturer.email,
            department: newLecturer.department,
            degree: newLecturer.degree,
            position: newLecturer.position
        });
        
        req.flash('success', `Đã thêm giảng viên ${name} thành công!`);
        res.redirect('/lecturers');
    } catch (error) {
        console.error('❌ Error creating lecturer:', error);
        req.flash('error', `Lỗi: ${error.message}`);
        res.redirect('/lecturers/create');
    }
};

// Hàm để lấy danh sách tất cả giảng viên
exports.getAllLecturers = async (req, res) => {
    try {
        const lecturers = await Lecturer.find();
        res.render('lecturers/index', {
            title: 'Danh sách Giảng viên',
            lecturers: lecturers
        });
    } catch (error) {
        res.status(500).send('Có lỗi xảy ra khi lấy danh sách giảng viên');
    }
};

// Hàm để lấy thông tin chi tiết của một giảng viên theo ID
exports.getLecturerById = async (req, res) => {
    try {
        const lecturer = await Lecturer.findById(req.params.id);
        if (!lecturer) {
            req.flash('error', 'Giảng viên không tồn tại');
            return res.redirect('/lecturers');
        }
        res.render('lecturers/detail', {
            title: 'Chi tiết Giảng viên',
            lecturer: lecturer
        });
    } catch (error) {
        req.flash('error', 'Có lỗi xảy ra khi lấy thông tin giảng viên');
        res.redirect('/lecturers');
    }
};

// Hiển thị form sửa giảng viên
exports.showEditForm = async (req, res) => {
    try {
        const lecturer = await Lecturer.findById(req.params.id);
        if (!lecturer) {
            req.flash('error', 'Giảng viên không tồn tại');
            return res.redirect('/lecturers');
        }
        res.render('lecturers/edit', {
            title: 'Sửa Giảng viên',
            lecturer: lecturer,
            error: null
        });
    } catch (error) {
        req.flash('error', 'Có lỗi xảy ra khi tải trang');
        res.redirect('/lecturers');
    }
};

// Hàm để cập nhật thông tin giảng viên (Web Form)
exports.updateLecturer = async (req, res) => {
    try {
        const updateData = {
            name: req.body.name,
            department: req.body.department,
            email: req.body.email,
            degree: req.body.degree,
            position: req.body.position
        };
        
        const lecturer = await Lecturer.findByIdAndUpdate(req.params.id, updateData, { new: true });
        if (!lecturer) {
            req.flash('error', 'Giảng viên không tồn tại');
            return res.redirect('/lecturers');
        }
        
        // Log activity
        await logActivity({
            action: 'update',
            entityType: 'lecturer',
            entityId: lecturer._id,
            description: `Cập nhật thông tin giảng viên: ${lecturer.name}`,
            userId: req.session?.user?._id,
            userName: req.session?.user?.name || 'Admin'
        });
        
        req.flash('success', 'Thông tin giảng viên đã được cập nhật thành công');
        res.redirect('/lecturers');
    } catch (error) {
        req.flash('error', 'Có lỗi xảy ra khi cập nhật giảng viên');
        res.redirect('/lecturers');
    }
};

// Hàm để xóa một giảng viên (Web Form)
exports.deleteLecturer = async (req, res) => {
    try {
        const lecturer = await Lecturer.findByIdAndDelete(req.params.id);
        if (!lecturer) {
            req.flash('error', 'Giảng viên không tồn tại');
            return res.redirect('/lecturers');
        }
        
        // Log activity
        await logActivity({
            action: 'delete',
            entityType: 'lecturer',
            entityId: lecturer._id,
            description: `Xóa giảng viên: ${lecturer.name}`,
            userId: req.session?.user?._id,
            userName: req.session?.user?.name || 'Admin'
        });
        
        req.flash('success', 'Giảng viên đã được xóa thành công');
        res.redirect('/lecturers');
    } catch (error) {
        req.flash('error', 'Có lỗi xảy ra khi xóa giảng viên');
        res.redirect('/lecturers');
    }
};

// API: Cập nhật thông tin giảng viên
exports.updateLecturerAPI = async (req, res) => {
    try {
        const { name, department } = req.body;
        const lecturer = await Lecturer.findByIdAndUpdate(req.params.id, { name, department }, { new: true });
        if (!lecturer) {
            return res.status(404).json({ message: 'Giảng viên không tồn tại' });
        }
        res.status(200).json({ message: 'Thông tin giảng viên đã được cập nhật', lecturer });
    } catch (error) {
        res.status(500).json({ message: 'Có lỗi xảy ra khi cập nhật giảng viên', error: error.message });
    }
};

// API: Xóa một giảng viên
exports.deleteLecturerAPI = async (req, res) => {
    try {
        const lecturer = await Lecturer.findByIdAndDelete(req.params.id);
        if (!lecturer) {
            return res.status(404).json({ message: 'Giảng viên không tồn tại' });
        }
        res.status(200).json({ message: 'Giảng viên đã được xóa thành công' });
    } catch (error) {
        res.status(500).json({ message: 'Có lỗi xảy ra khi xóa giảng viên', error: error.message });
    }
};