// src/controllers/gradeController.js
const Grade = require('../models/Grade');
const KPI = require('../models/KPI');
const Lecturer = require('../models/Lecturer');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const { logActivity } = require('../utils/activityLogger');

// Hiển thị form tạo grade mới
exports.showCreateForm = async (req, res) => {
    try {
        const lecturers = await Lecturer.find();
        res.render('grades/create', {
            title: 'Tạo đánh giá mới',
            lecturers: lecturers,
            error: null
        });
    } catch (error) {
        res.status(500).send('Có lỗi xảy ra khi tải trang');
    }
};

// Hàm tạo grade mới (alias của calculateGrade)
exports.createGrade = async (req, res) => {
    try {
        const { lecturerId, teachingHours, researchPapers } = req.body;

        // Validate input
        if (!lecturerId || !teachingHours) {
            req.flash('error', 'Vui lòng nhập đầy đủ giảng viên và số giờ giảng dạy');
            return res.redirect('/grades/create');
        }

        // Convert to numbers and handle empty research papers
        const hours = parseFloat(teachingHours) || 0;
        const papers = parseFloat(researchPapers) || 0;

        // Tính tổng điểm dựa trên giờ dạy và số bài nghiên cứu
        // Cho phép chỉ có giờ dạy mà không cần bài nghiên cứu
        const totalScore = (hours * 0.5) + (papers * 1.5);

        // Kiểm tra giảng viên tồn tại
        const lecturer = await Lecturer.findById(lecturerId);
        if (!lecturer) {
            req.flash('error', 'Giảng viên không tồn tại');
            return res.redirect('/grades/create');
        }

        // Tạo một bản ghi điểm mới
        const newGrade = new Grade({
            lecturer: lecturerId,
            teaching_hours: hours,
            research_papers: papers,
            total_score: totalScore
        });

        // Lưu điểm vào cơ sở dữ liệu
        await newGrade.save();

        console.log('✅ Đã lưu grade:', {
            lecturer: lecturer.name,
            teaching_hours: hours,
            research_papers: papers,
            total_score: totalScore
        });

        // Log activity
        await logActivity({
            action: 'create',
            entityType: 'grade',
            entityId: newGrade._id,
            description: `Chấm điểm KPI cho ${lecturer.name}: ${totalScore.toFixed(2)} điểm`,
            userId: req.session?.user?._id,
            userName: req.session?.user?.name || 'Admin'
        });

        req.flash('success', `Đã chấm điểm thành công cho ${lecturer.name}: ${totalScore.toFixed(2)} điểm`);
        res.redirect('/grades');
    } catch (error) {
        console.error('❌ Lỗi khi tạo grade:', error);
        req.flash('error', 'Có lỗi xảy ra khi tính điểm: ' + error.message);
        res.redirect('/grades/create');
    }
};

// Hiển thị trang danh sách chấm điểm
exports.showGradesList = async (req, res) => {
    try {
        const grades = await Grade.find().populate('lecturer').sort({ createdAt: -1 });
        
        // Log để debug nếu có grade không có lecturer
        grades.forEach((grade, index) => {
            if (!grade.lecturer) {
                console.warn(`⚠️ Grade ${index + 1} (ID: ${grade._id}) không có lecturer`);
            }
        });
        
        res.render('grades/index', {
            title: 'Chấm điểm KPI',
            grades: grades,
            success: req.flash('success'),
            error: req.flash('error')
        });
    } catch (error) {
        console.error('❌ Lỗi khi tải danh sách grades:', error);
        res.status(500).send('Có lỗi xảy ra khi tải trang');
    }
};

// Hiển thị trang báo cáo
exports.showReportPage = async (req, res) => {
    try {
        // Lấy tất cả grades và populate lecturer, sắp xếp theo điểm giảm dần
        const grades = await Grade.find()
            .populate('lecturer')
            .sort({ total_score: -1, createdAt: -1 });
        
        // Lọc bỏ các grade không có lecturer (trường hợp lecturer đã bị xóa)
        const validGrades = grades.filter(g => g.lecturer);
        
        console.log('📊 Báo cáo KPI:', {
            totalGrades: validGrades.length,
            avgScore: validGrades.length > 0 
                ? (validGrades.reduce((sum, g) => sum + (g.total_score || 0), 0) / validGrades.length).toFixed(2)
                : 0,
            excellent: validGrades.filter(g => g.total_score >= 8.5).length,
            good: validGrades.filter(g => g.total_score >= 7 && g.total_score < 8.5).length,
            average: validGrades.filter(g => g.total_score >= 5 && g.total_score < 7).length,
            poor: validGrades.filter(g => g.total_score < 5).length
        });
        
        res.render('grades/report', {
            title: 'Báo cáo KPI',
            grades: validGrades
        });
    } catch (error) {
        console.error('❌ Lỗi khi tải báo cáo:', error);
        res.status(500).send('Có lỗi xảy ra khi tải trang');
    }
};

// Hàm để tính điểm và lưu vào cơ sở dữ liệu
exports.calculateGrade = async (req, res) => {
    try {
        const { lecturerId, teachingHours, researchPapers } = req.body;

        // Tính tổng điểm dựa trên giờ dạy và số bài nghiên cứu
        const totalScore = teachingHours * 0.5 + researchPapers * 1.5;

        // Tạo một bản ghi điểm mới
        const newGrade = new Grade({
            lecturer: lecturerId,
            teaching_hours: teachingHours,
            research_papers: researchPapers,
            total_score: totalScore
        });

        // Lưu điểm vào cơ sở dữ liệu
        await newGrade.save();

        // Cập nhật KPI tương ứng
        await KPI.findOneAndUpdate(
            { lecturer_name: lecturerId },
            { $set: { total_score: totalScore } },
            { new: true }
        );

        req.flash('success', 'Điểm đã được tính và lưu thành công!');
        res.redirect('/grades');
    } catch (error) {
        req.flash('error', 'Có lỗi xảy ra khi tính điểm');
        res.redirect('/grades');
    }
};

// Hàm để lấy danh sách điểm (cho API)
exports.getGrades = async (req, res) => {
    try {
        const grades = await Grade.find().populate('lecturer');
        res.status(200).json(grades);
    } catch (error) {
        res.status(500).json({ message: 'Có lỗi xảy ra khi lấy danh sách điểm.', error });
    }
};

// Hàm xuất báo cáo PDF cho giảng viên
exports.exportGradeToPDF = async (req, res) => {
    try {
        const lecturerId = req.params.id;
        
        // Tìm thông tin giảng viên
        const lecturer = await Lecturer.findById(lecturerId);
        if (!lecturer) {
            return res.status(404).json({ message: 'Không tìm thấy giảng viên' });
        }

        // Tìm KPI của giảng viên
        const kpi = await KPI.findOne({ lecturer_name: lecturer.name });
        
        // Tạo PDF document
        const doc = new PDFDocument({ 
            size: 'A4',
            margin: 50
        });

        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=KPI_Report_${lecturer.name.replace(/\s+/g, '_')}.pdf`);

        // Pipe PDF to response
        doc.pipe(res);

        // Add content to PDF
        // Header
        doc.fontSize(20)
           .font('Helvetica-Bold')
           .text('DAI HOC THAI BINH DUONG', { align: 'center' })
           .fontSize(16)
           .text('BAO CAO DANH GIA KPI GIANG VIEN', { align: 'center' })
           .moveDown();

        // Horizontal line
        doc.moveTo(50, doc.y)
           .lineTo(545, doc.y)
           .stroke()
           .moveDown();

        // Lecturer Information
        doc.fontSize(12)
           .font('Helvetica-Bold')
           .text('THONG TIN GIANG VIEN', { underline: true })
           .moveDown(0.5);

        doc.font('Helvetica')
           .text(`Ho va ten: ${lecturer.name}`)
           .text(`Hoc vi: ${lecturer.degree || 'Chua cap nhat'}`)
           .text(`Chuc vu: ${lecturer.position || 'Chua cap nhat'}`)
           .text(`Khoa: ${lecturer.department}`)
           .text(`Email: ${lecturer.email}`)
           .moveDown();

        // KPI Information
        doc.fontSize(12)
           .font('Helvetica-Bold')
           .text('KET QUA DANH GIA KPI', { underline: true })
           .moveDown(0.5);

        if (kpi) {
            doc.font('Helvetica')
               .text(`So gio giang day: ${kpi.teaching_hours} gio`)
               .text(`So bai nghien cuu: ${kpi.research_papers} bai`)
               .text(`Tong diem KPI: ${kpi.total_score} diem`)
               .moveDown();

            // Performance Rating
            let rating = 'Trung binh';
            let ratingColor = 'black';
            
            if (kpi.total_score >= 90) {
                rating = 'Xuat sac';
            } else if (kpi.total_score >= 80) {
                rating = 'Tot';
            } else if (kpi.total_score >= 70) {
                rating = 'Kha';
            }

            doc.font('Helvetica-Bold')
               .text(`Xep loai: ${rating}`, { continued: false })
               .moveDown();
        } else {
            doc.font('Helvetica')
               .text('Chua co du lieu danh gia KPI')
               .moveDown();
        }

        // Footer
        doc.moveTo(50, doc.y)
           .lineTo(545, doc.y)
           .stroke()
           .moveDown();

        const currentDate = new Date().toLocaleDateString('vi-VN');
        doc.fontSize(10)
           .font('Helvetica')
           .text(`Ngay xuat bao cao: ${currentDate}`, { align: 'right' })
           .text('He thong quan ly KPI - Dai hoc Thai Binh Duong', { align: 'center' });

        // Finalize PDF
        doc.end();

    } catch (error) {
        console.error('PDF Export Error:', error);
        res.status(500).json({ message: 'Co loi xay ra khi xuat PDF', error: error.message });
    }
};

// Hiển thị form edit grade
exports.showEditForm = async (req, res) => {
    try {
        const gradeId = req.params.id;
        const grade = await Grade.findById(gradeId).populate('lecturer');
        
        if (!grade) {
            req.flash('error', 'Không tìm thấy grade');
            return res.redirect('/grades');
        }

        const lecturers = await Lecturer.find();
        
        res.render('grades/edit', {
            title: 'Chỉnh sửa đánh giá',
            grade: grade,
            lecturers: lecturers,
            error: null
        });
    } catch (error) {
        console.error('Error showing edit form:', error);
        req.flash('error', 'Có lỗi xảy ra');
        res.redirect('/grades');
    }
};

// Cập nhật grade
exports.updateGrade = async (req, res) => {
    try {
        const gradeId = req.params.id;
        const { lecturerId, teachingHours, researchPapers } = req.body;

        const hours = parseFloat(teachingHours) || 0;
        const papers = parseFloat(researchPapers) || 0;
        const totalScore = (hours * 0.5) + (papers * 1.5);

        await Grade.findByIdAndUpdate(gradeId, {
            lecturer: lecturerId,
            teaching_hours: hours,
            research_papers: papers,
            total_score: totalScore
        });

        req.flash('success', 'Đã cập nhật đánh giá thành công');
        res.redirect('/grades');
    } catch (error) {
        console.error('Error updating grade:', error);
        req.flash('error', 'Có lỗi xảy ra khi cập nhật');
        res.redirect('/grades');
    }
};

// Xóa grade
exports.deleteGrade = async (req, res) => {
    try {
        const gradeId = req.params.id;
        await Grade.findByIdAndDelete(gradeId);
        
        req.flash('success', 'Đã xóa đánh giá thành công');
        res.redirect('/grades');
    } catch (error) {
        console.error('Error deleting grade:', error);
        req.flash('error', 'Có lỗi xảy ra khi xóa');
        res.redirect('/grades');
    }
};