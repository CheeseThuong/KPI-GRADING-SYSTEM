// src/utils/validation.js
const { body, validationResult } = require('express-validator');

// Hàm kiểm tra dữ liệu đầu vào cho việc tạo giảng viên
const validateLecturer = () => {
    return [
        body('name').notEmpty().withMessage('Tên giảng viên không được để trống'),
        body('department').notEmpty().withMessage('Khoa không được để trống')
    ];
};

// Hàm kiểm tra dữ liệu đầu vào cho việc tạo KPI
const validateKPI = () => {
    return [
        body('lecturer_name').notEmpty().withMessage('Tên giảng viên không được để trống'),
        body('teaching_hours').isNumeric().withMessage('Giờ giảng phải là số'),
        body('research_papers').isNumeric().withMessage('Số bài nghiên cứu phải là số'),
        body('total_score').isNumeric().withMessage('Điểm tổng phải là số')
    ];
};

// Hàm kiểm tra dữ liệu đầu vào cho việc đăng ký người dùng
const validateUserRegistration = () => {
    return [
        body('username').notEmpty().withMessage('Tên người dùng không được để trống'),
        body('password').isLength({ min: 6 }).withMessage('Mật khẩu phải có ít nhất 6 ký tự'),
        body('email').isEmail().withMessage('Email không hợp lệ')
    ];
};

// Hàm kiểm tra dữ liệu đầu vào cho việc đăng nhập
const validateUserLogin = () => {
    return [
        body('username').notEmpty().withMessage('Tên người dùng không được để trống'),
        body('password').notEmpty().withMessage('Mật khẩu không được để trống')
    ];
};

// Hàm kiểm tra kết quả của các yêu cầu xác thực
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
};

module.exports = {
    validateLecturer,
    validateKPI,
    validateUserRegistration,
    validateUserLogin,
    handleValidationErrors
};