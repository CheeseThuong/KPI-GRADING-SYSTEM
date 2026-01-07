const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Định nghĩa schema cho mô hình User
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, 'Tên đăng nhập là bắt buộc'],
        unique: true,
        trim: true,
        minlength: [3, 'Tên đăng nhập phải có ít nhất 3 ký tự']
    },
    email: {
        type: String,
        required: [true, 'Email là bắt buộc'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^\S+@\S+\.\S+$/, 'Email không hợp lệ']
    },
    password: {
        type: String,
        required: [true, 'Mật khẩu là bắt buộc'],
        minlength: [6, 'Mật khẩu phải có ít nhất 6 ký tự']
    },
    name: {
        type: String,
        required: [true, 'Họ tên là bắt buộc'],
        trim: true
    },
    role: {
        type: String,
        enum: ['lecturer', 'admin'],
        default: 'lecturer'
    },
    resetPasswordToken: {
        type: String
    },
    resetPasswordExpires: {
        type: Date
    }
}, { timestamps: true });

// Method để so sánh mật khẩu
userSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Xuất mô hình User
module.exports = mongoose.model('User', userSchema);