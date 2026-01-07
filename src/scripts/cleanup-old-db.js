// Script xóa database cũ "kpi-grading-system" để tránh nhầm lẫn
require('dotenv').config();
const mongoose = require('mongoose');

const cleanupOldDatabase = async () => {
    try {
        // Kết nối vào database cũ
        const oldDbUri = 'mongodb://localhost:27017/kpi-grading-system';
        
        console.log('🔄 Đang kết nối vào database cũ...');
        await mongoose.connect(oldDbUri);
        
        console.log('✅ Đã kết nối thành công!');
        console.log('🗑️  Đang xóa database "kpi-grading-system"...');
        
        // Drop toàn bộ database
        await mongoose.connection.dropDatabase();
        
        console.log('✅ Đã xóa thành công database "kpi-grading-system"!');
        console.log('');
        console.log('═══════════════════════════════════════');
        console.log('✓ Database hiện tại đang sử dụng:');
        console.log('  → mongodb://localhost:27017/kpi_tbd_project');
        console.log('═══════════════════════════════════════');
        
        await mongoose.connection.close();
        process.exit(0);
        
    } catch (error) {
        console.error('❌ Lỗi:', error.message);
        process.exit(1);
    }
};

cleanupOldDatabase();
