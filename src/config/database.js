// src/config/database.js
const mongoose = require('mongoose');
require('dotenv').config(); // Nạp biến môi trường từ file .env

// Hàm kết nối đến cơ sở dữ liệu MongoDB
const connectDB = async () => {
    try {
        // Kết nối đến MongoDB sử dụng chuỗi kết nối từ biến môi trường
        await mongoose.connect(process.env.MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('Kết nối đến cơ sở dữ liệu MongoDB thành công');
    } catch (error) {
        console.error('Lỗi kết nối đến cơ sở dữ liệu MongoDB:', error.message);
        process.exit(1); // Thoát ứng dụng nếu không thể kết nối
    }
};

// Xuất hàm kết nối
module.exports = connectDB;