const mongoose = require('mongoose');

// Định nghĩa schema cho mô hình Grade
const gradeSchema = new mongoose.Schema({
    lecturer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Lecturer',
        required: true // Trường này là bắt buộc
    },
    teaching_hours: {
        type: Number,
        required: true,
        min: 0 // Số giờ giảng dạy phải >= 0
    },
    research_papers: {
        type: Number,
        default: 0,
        min: 0 // Số bài nghiên cứu (không bắt buộc, mặc định 0)
    },
    total_score: {
        type: Number,
        required: true // Tổng điểm KPI
    },
    comments: {
        type: String,
        default: '' // Nhận xét (không bắt buộc)
    },
    createdAt: {
        type: Date,
        default: Date.now // Thời gian tạo mặc định là thời điểm hiện tại
    }
});

// Xuất mô hình Grade
module.exports = mongoose.model('Grade', gradeSchema);