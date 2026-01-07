// File: src/scripts/seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Lecturer = require('../models/Lecturer');
const User = require('../models/User');

// Kết nối Database (Lấy từ .env hoặc mặc định localhost)
const dbURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/kpi_tbd_project';

const seedData = async () => {
    try {
        await mongoose.connect(dbURI);
        console.log('🌱 Đã kết nối MongoDB...');

        // 1. Xóa dữ liệu cũ để tránh trùng lặp
        await Lecturer.deleteMany({});
        await User.deleteMany({});
        console.log('🧹 Đã dọn sạch dữ liệu cũ...');

        // 2. Tạo tài khoản Admin
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('123456', salt);
        
        await User.create({
            username: 'admin',
            email: 'admin@tbd.edu.vn',
            name: 'Quản trị viên hệ thống',
            password: hashedPassword,
            role: 'admin'
        });
        console.log('👤 Đã tạo tài khoản Admin (User: admin / Pass: 123456)');

        // 3. Danh sách giảng viên từ Đại học Thái Bình Dương
        const lecturersData = [
            // ========== KHOA CNTT & BÁN DẪN ==========
            { name: "ThS. Nguyễn Đăng Bắc", degree: "ThS", position: "Trưởng khoa", department: "Công nghệ thông tin và Bán dẫn", email: "bac.nd@tbd.edu.vn" },
            { name: "TS. Nguyễn Đăng Phương Lan", degree: "TS", position: "Giảng viên", department: "Công nghệ thông tin và Bán dẫn", email: "lan.ndp@tbd.edu.vn" },
            { name: "Trần Quốc Tuấn", degree: "", position: "Thư ký Khoa", department: "Công nghệ thông tin và Bán dẫn", email: "tuan.tq@tbd.edu.vn" },
            { name: "TS. Đặng Trường Sơn", degree: "TS", position: "Giảng viên", department: "Công nghệ thông tin và Bán dẫn", email: "son.dt@tbd.edu.vn" },
            { name: "TS. Nguyễn Hữu Trọng", degree: "TS", position: "Giảng viên", department: "Công nghệ thông tin và Bán dẫn", email: "trong.nh@tbd.edu.vn" },
            { name: "TS. Nguyễn Đức Thuần", degree: "TS", position: "Giảng viên", department: "Công nghệ thông tin và Bán dẫn", email: "thuan.nd@tbd.edu.vn" },
            { name: "TS. Phan Thanh Sơn", degree: "TS", position: "Giảng viên", department: "Công nghệ thông tin và Bán dẫn", email: "son.pt@tbd.edu.vn" },
            { name: "ThS. Lê Hữu Tuấn", degree: "ThS", position: "Giảng viên", department: "Công nghệ thông tin và Bán dẫn", email: "tuan.lh@tbd.edu.vn" },
            { name: "ThS. Phạm Xuân Bình", degree: "ThS", position: "Giảng viên", department: "Công nghệ thông tin và Bán dẫn", email: "binh.px@tbd.edu.vn" },
            { name: "ThS. Nguyễn Văn Tự", degree: "ThS", position: "Giảng viên", department: "Công nghệ thông tin và Bán dẫn", email: "tu.nv@tbd.edu.vn" },
            { name: "ThS. Nguyễn Khắc Huy", degree: "ThS", position: "Giảng viên", department: "Công nghệ thông tin và Bán dẫn", email: "huy.nk@tbd.edu.vn" },

            // ========== KHOA THIẾT KẾ & TRUYỀN THÔNG ==========
            { name: "TS. Huỳnh Thanh Trang", degree: "TS", position: "Trưởng khoa", department: "Thiết kế và Truyền thông", email: "trang.ht@tbd.edu.vn" },
            { name: "Nguyễn Thị Thùy Linh", degree: "", position: "Thư ký khoa", department: "Thiết kế và Truyền thông", email: "linh.ntt@tbd.edu.vn" },
            { name: "PGS.TS. Trần Duy Hinh", degree: "PGS.TS", position: "Giảng viên", department: "Thiết kế và Truyền thông", email: "hinh.td@tbd.edu.vn" },
            { name: "TS. Phạm Vũ Lan Anh", degree: "TS", position: "Giảng viên", department: "Thiết kế và Truyền thông", email: "anh.pvl@tbd.edu.vn" },
            { name: "ThS. Trần Đức Trung", degree: "ThS", position: "Giảng viên", department: "Thiết kế và Truyền thông", email: "trung.td@tbd.edu.vn" },
            { name: "ThS. Nguyễn Thị Thanh Thủy", degree: "ThS", position: "Giảng viên", department: "Thiết kế và Truyền thông", email: "thuy.ntt@tbd.edu.vn" },
            { name: "ThS. Nguyễn Thị Thùy Dung", degree: "ThS", position: "Giảng viên", department: "Thiết kế và Truyền thông", email: "dung.ntt@tbd.edu.vn" },
            { name: "ThS. Trần Văn Hoan", degree: "ThS", position: "Giảng viên", department: "Thiết kế và Truyền thông", email: "hoan.tv@tbd.edu.vn" },
            { name: "ThS. Hồ Thị Hoàng Mỹ", degree: "ThS", position: "Giảng viên", department: "Thiết kế và Truyền thông", email: "my.hth@tbd.edu.vn" },
            { name: "ThS. Đàm Văn Đô", degree: "ThS", position: "Giảng viên", department: "Thiết kế và Truyền thông", email: "do.dv@tbd.edu.vn" },

            // ========== KHOA KHOA HỌC CƠ BẢN ==========
            { name: "ThS. Nguyễn Trần Bảo Trinh", degree: "ThS", position: "Trưởng khoa", department: "Khoa học cơ bản", email: "trinh.ntb@tbd.edu.vn" },
            { name: "Nguyễn Thị Thùy Linh", degree: "", position: "Thư ký khoa", department: "Khoa học cơ bản", email: "linh.ntt.khcb@tbd.edu.vn" },
            { name: "PGS.TS. Phạm Văn Huynh", degree: "PGS.TS", position: "Giảng viên", department: "Khoa học cơ bản", email: "huynh.pv@tbd.edu.vn" },
            { name: "TS. Lê Nguyễn Hoàng Giang", degree: "TS", position: "Giảng viên", department: "Khoa học cơ bản", email: "giang.lnh@tbd.edu.vn" },
            { name: "ThS. Hồ Thị Thủy Vân", degree: "ThS", position: "Giảng viên", department: "Khoa học cơ bản", email: "van.htt@tbd.edu.vn" },
            { name: "ThS. Nguyễn Đăng Huyền Trân", degree: "ThS", position: "Giảng viên", department: "Khoa học cơ bản", email: "tran.ndh@tbd.edu.vn" },

            // ========== KHOA KINH TẾ & QUẢN TRỊ ==========
            { name: "TS. Đinh Thị Thu Hà", degree: "TS", position: "Trưởng khoa", department: "Kinh tế và Quản trị", email: "ha.dtt@tbd.edu.vn" },
            { name: "Phạm Mỹ Linh", degree: "", position: "Thư ký khoa", department: "Kinh tế và Quản trị", email: "linh.pm@tbd.edu.vn" },
            { name: "PGS.TS. Ngô Hướng", degree: "PGS.TS", position: "Giảng viên", department: "Kinh tế và Quản trị", email: "huong.n@tbd.edu.vn" },
            { name: "PGS.TS. Đỗ Thị Thanh Vinh", degree: "PGS.TS", position: "Giảng viên", department: "Kinh tế và Quản trị", email: "vinh.dtt@tbd.edu.vn" },
            { name: "PGS.TS. Nguyễn Đức Thành", degree: "PGS.TS", position: "Giảng viên", department: "Kinh tế và Quản trị", email: "thanh.nd@tbd.edu.vn" },
            { name: "TS. Lê Thị Kiều Anh", degree: "TS", position: "Giảng viên", department: "Kinh tế và Quản trị", email: "anh.ltk@tbd.edu.vn" },
            { name: "TS. Hồ Thị Diệu Thu", degree: "TS", position: "Giảng viên", department: "Kinh tế và Quản trị", email: "thu.htd@tbd.edu.vn" },
            { name: "TS. Nguyễn Khương", degree: "TS", position: "Giảng viên", department: "Kinh tế và Quản trị", email: "khuong.n@tbd.edu.vn" },
            { name: "TS. Nguyễn Dạ Thảo", degree: "TS", position: "Giảng viên", department: "Kinh tế và Quản trị", email: "thao.nd@tbd.edu.vn" },
            { name: "ThS. Đặng Hoàng Thái Hiền", degree: "ThS", position: "Giảng viên", department: "Kinh tế và Quản trị", email: "hien.dht@tbd.edu.vn" },
            { name: "ThS. Phan Thị Thanh Nhàn", degree: "ThS", position: "Giảng viên", department: "Kinh tế và Quản trị", email: "nhan.ptt@tbd.edu.vn" },
            { name: "ThS. Phạm Thị Hương Giang", degree: "ThS", position: "Giảng viên", department: "Kinh tế và Quản trị", email: "giang.pth@tbd.edu.vn" },

            // ========== KHOA LUẬT & QUẢN LÝ NHÀ NƯỚC ==========
            { name: "ThS. Lê Anh Văn", degree: "ThS", position: "Trưởng khoa", department: "Luật và Quản lý Nhà nước", email: "van.la@tbd.edu.vn" },
            { name: "Nguyễn Thị Ngân Hà", degree: "", position: "Thư ký khoa", department: "Luật và Quản lý Nhà nước", email: "ha.ntn@tbd.edu.vn" },
            { name: "GS.TS. Nguyễn Đăng Dung", degree: "GS.TS", position: "Giảng viên", department: "Luật và Quản lý Nhà nước", email: "dung.nd@tbd.edu.vn" },
            { name: "Michael William Burnbaum", degree: "", position: "Giảng viên", department: "Luật và Quản lý Nhà nước", email: "michael.b@tbd.edu.vn" },
            { name: "TS. Bùi Minh Trung", degree: "TS", position: "Giảng viên", department: "Luật và Quản lý Nhà nước", email: "trung.bm@tbd.edu.vn" },
            { name: "TS. Nguyễn Đình Thơ", degree: "TS", position: "Giảng viên", department: "Luật và Quản lý Nhà nước", email: "tho.nd@tbd.edu.vn" },
            { name: "ThS. Phan Thị Hồng Hạnh", degree: "ThS", position: "Giảng viên", department: "Luật và Quản lý Nhà nước", email: "hanh.pth@tbd.edu.vn" },
            { name: "ThS. Võ Thành Nam", degree: "ThS", position: "Giảng viên", department: "Luật và Quản lý Nhà nước", email: "nam.vt@tbd.edu.vn" },

            // ========== KHOA DU LỊCH ==========
            { name: "ThS. Võ Trần Hải Linh", degree: "ThS", position: "Trưởng khoa", department: "Du lịch", email: "linh.vth@tbd.edu.vn" },
            { name: "Nguyễn Thị Thùy Linh", degree: "", position: "Thư ký khoa", department: "Du lịch", email: "linh.ntt.dl@tbd.edu.vn" },
            { name: "TS. Lê Anh Thư", degree: "TS", position: "Giảng viên", department: "Du lịch", email: "thu.la@tbd.edu.vn" },
            { name: "ThS. Nguyễn Thị Thanh Tâm", degree: "ThS", position: "Giảng viên", department: "Du lịch", email: "tam.ntt@tbd.edu.vn" },
            { name: "ThS. Vũ Thị Thúy Vy", degree: "ThS", position: "Giảng viên", department: "Du lịch", email: "vy.vtt@tbd.edu.vn" },
            { name: "ThS. Trịnh Duy Hiển", degree: "ThS", position: "Giảng viên", department: "Du lịch", email: "hien.td@tbd.edu.vn" },

            // ========== KHOA NGÔN NGỮ & VĂN HÓA ==========
            { name: "TS. Trương Anh Tuấn", degree: "TS", position: "Trưởng khoa", department: "Ngôn ngữ và Văn hóa", email: "tuan.ta@tbd.edu.vn" },
            { name: "ThS. Nguyễn Thuận Tuyết Sương", degree: "ThS", position: "Trưởng bộ môn", department: "Ngôn ngữ và Văn hóa", email: "suong.ntt@tbd.edu.vn" },
            { name: "GS. Park Jong Ryul", degree: "GS", position: "Chủ tịch sáng lập TT Hàn Quốc", department: "Ngôn ngữ và Văn hóa", email: "park@tbd.edu.vn" },
            { name: "ThS. Châu Bích Tuyền", degree: "ThS", position: "Trưởng bộ môn", department: "Ngôn ngữ và Văn hóa", email: "tuyen.cb@tbd.edu.vn" },
            { name: "TS. Lê Hoàng Dũng", degree: "TS", position: "Giảng viên", department: "Ngôn ngữ và Văn hóa", email: "dung.lh@tbd.edu.vn" },
            { name: "TS. Nguyễn Thị Quỳnh Anh", degree: "TS", position: "Giảng viên", department: "Ngôn ngữ và Văn hóa", email: "anh.ntq@tbd.edu.vn" },
            { name: "ThS. Trần Thị Lan Hương", degree: "ThS", position: "Giảng viên", department: "Ngôn ngữ và Văn hóa", email: "huong.ttl@tbd.edu.vn" },
            { name: "ThS. Phạm Thị Kim Ngân", degree: "ThS", position: "Giảng viên", department: "Ngôn ngữ và Văn hóa", email: "ngan.ptk@tbd.edu.vn" }
        ];

        await Lecturer.insertMany(lecturersData);
        console.log(`✅ Đã thêm thành công ${lecturersData.length} giảng viên vào Database!`);
        console.log('');
        console.log('═══════════════════════════════════════');
        console.log('📊 TỔNG KẾT SEEDING:');
        console.log('   ✓ 1 Admin account');
        console.log(`   ✓ ${lecturersData.length} Giảng viên (7 Khoa)`);
        console.log('');
        console.log('🔐 Tài khoản Admin:');
        console.log('   Username: admin');
        console.log('   Password: 123456');
        console.log('═══════════════════════════════════════');

        process.exit(0);
    } catch (error) {
        console.error('❌ Lỗi:', error);
        process.exit(1);
    }
};

seedData();
