const mongoose = require('mongoose');

// Định nghĩa schema cho mô hình Giảng viên
const lecturerSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Tên giảng viên là bắt buộc'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email là bắt buộc'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^\S+@\S+\.\S+$/, 'Email không hợp lệ']
    },
    degree: {
        type: String,
        default: '',
        trim: true // TS, ThS, PGS.TS, GS.TS, etc.
    },
    position: {
        type: String,
        required: [true, 'Chức vụ là bắt buộc'],
        trim: true // Trưởng khoa, Thư ký, Giảng viên, etc.
    },
    department: {
        type: String,
        required: [true, 'Khoa là bắt buộc'],
        trim: true
    }
}, { timestamps: true });

// Xuất mô hình Giảng viên
module.exports = mongoose.model('Lecturer', lecturerSchema);