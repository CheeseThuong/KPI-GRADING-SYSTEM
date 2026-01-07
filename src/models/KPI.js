// src/models/KPI.js
const mongoose = require('mongoose');

// Định nghĩa schema cho KPIRecord
const kpiSchema = new mongoose.Schema({
    lecturer_name: {
        type: String,
        required: true // Tên giảng viên là bắt buộc
    },
    teaching_hours: {
        type: Number,
        required: true // Số giờ giảng dạy là bắt buộc
    },
    research_papers: {
        type: Number,
        required: true // Số bài nghiên cứu là bắt buộc
    },
    total_score: {
        type: Number,
        required: true // Tổng điểm là bắt buộc
    }
});

// Xuất mô hình KPI
module.exports = mongoose.model('KPI', kpiSchema);