require('dotenv').config();
const app = require('./src/app');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/kpi_tbd_project';

// Kiểm tra file .env
console.log('========================================');
console.log('🔍 KIỂM TRA CẤU HÌNH HỆ THỐNG');
console.log('========================================');

const envPath = path.join(__dirname, '.env');
if (!fs.existsSync(envPath)) {
  console.error('⚠️  CẢNH BÁO: File .env không tồn tại!');
  console.log('💡 Hướng dẫn:');
  console.log('   1. Copy file .env.example thành .env');
  console.log('   2. Chỉnh sửa cấu hình phù hợp với môi trường của bạn');
  console.log('   Windows: copy .env.example .env');
  console.log('   Linux/Mac: cp .env.example .env');
  console.log('');
}

// Kiểm tra các biến môi trường quan trọng
if (!process.env.SESSION_SECRET) {
  console.warn('⚠️  CẢNH BÁO: SESSION_SECRET chưa được thiết lập trong .env');
  console.log('💡 Sử dụng giá trị mặc định (không khuyến nghị cho production)');
}

if (!process.env.JWT_SECRET) {
  console.warn('⚠️  CẢNH BÁO: JWT_SECRET chưa được thiết lập trong .env');
  console.log('💡 Sử dụng giá trị mặc định (không khuyến nghị cho production)');
}

console.log('✅ Môi trường:', process.env.NODE_ENV || 'development');
console.log('✅ Cổng server:', PORT);
console.log('✅ MongoDB URI:', MONGODB_URI.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@')); // Ẩn password
console.log('========================================');
console.log('');

// Connect to MongoDB
console.log('📡 Đang kết nối đến MongoDB...');
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(async () => {
  console.log('✅ Kết nối MongoDB thành công!');
  console.log(`📂 Database: ${mongoose.connection.name}`);
  console.log('');
  
  // Start server
  app.listen(PORT, () => {
    console.log('========================================');
    console.log('🚀 SERVER ĐANG CHẠY THÀNH CÔNG!');
    console.log('========================================');
    console.log(`🌐 URL: http://localhost:${PORT}`);
    console.log(`📝 Để seed dữ liệu mẫu: npm run seed`);
    console.log(`🛑 Để dừng server: Ctrl+C`);
    console.log('========================================');
    console.log('');
  });
})
.catch((error) => {
  console.log('');
  console.error('========================================');
  console.error('❌ LỖI KẾT NỐI MONGODB');
  console.error('========================================');
  console.error('Chi tiết lỗi:', error.message);
  console.log('');
  console.log('💡 HƯỚNG DẪN XỬ LÝ:');
  console.log('');
  console.log('1. KIỂM TRA MONGODB LOCAL:');
  console.log('   Windows:');
  console.log('   - Mở Services (services.msc) và kiểm tra MongoDB service');
  console.log('   - Hoặc chạy: net start MongoDB');
  console.log('   ');
  console.log('   Mac:');
  console.log('   - Chạy: brew services start mongodb-community');
  console.log('   - Hoặc: mongod --config /usr/local/etc/mongod.conf');
  console.log('   ');
  console.log('   Linux:');
  console.log('   - Chạy: sudo systemctl start mongodb');
  console.log('   - Hoặc: sudo systemctl start mongod');
  console.log('');
  console.log('2. HOẶC SỬ DỤNG MONGODB ATLAS (Cloud):');
  console.log('   - Đăng ký miễn phí tại: https://www.mongodb.com/cloud/atlas');
  console.log('   - Tạo cluster và lấy connection string');
  console.log('   - Cập nhật MONGODB_URI trong file .env');
  console.log('');
  console.log('3. KIỂM TRA FILE .ENV:');
  console.log('   - Đảm bảo MONGODB_URI đã được cấu hình đúng');
  console.log('   - Kiểm tra username/password nếu dùng MongoDB Atlas');
  console.log('   - Kiểm tra IP whitelist trong MongoDB Atlas');
  console.log('');
  console.log('========================================');
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('');
  console.error('========================================');
  console.error('❌ LỖI KHÔNG ĐƯỢC XỬ LÝ (Unhandled Rejection)');
  console.error('========================================');
  console.error('Chi tiết:', err);
  console.error('========================================');
  console.error('');
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('');
  console.error('========================================');
  console.error('❌ LỖI NGHIÊM TRỌNG (Uncaught Exception)');
  console.error('========================================');
  console.error('Chi tiết:', err);
  console.error('========================================');
  console.error('');
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('');
  console.log('🛑 Nhận tín hiệu SIGTERM. Đang dừng server...');
  mongoose.connection.close(false, () => {
    console.log('✅ Đã đóng kết nối MongoDB');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('');
  console.log('🛑 Nhận tín hiệu SIGINT (Ctrl+C). Đang dừng server...');
  mongoose.connection.close(false, () => {
    console.log('✅ Đã đóng kết nối MongoDB');
    console.log('👋 Tạm biệt!');
    process.exit(0);
  });
});