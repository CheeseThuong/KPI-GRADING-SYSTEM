// src/middleware/errorHandler.js
const errorHandler = (err, req, res, next) => {
    // Ghi log lỗi vào console
    console.error(err.stack);
    
    // Trả về phản hồi lỗi cho người dùng
    res.status(500).json({
        message: 'Đã xảy ra lỗi, vui lòng thử lại sau.',
        error: err.message
    });
};

module.exports = errorHandler;