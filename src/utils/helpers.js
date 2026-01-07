// File này chứa các hàm trợ giúp có thể được sử dụng trong toàn bộ ứng dụng.

const formatDate = (date) => {
    // Hàm định dạng ngày tháng
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(date).toLocaleDateString('vi-VN', options);
};

const calculateAverage = (scores) => {
    // Hàm tính trung bình của một mảng điểm
    if (scores.length === 0) return 0;
    const total = scores.reduce((acc, score) => acc + score, 0);
    return total / scores.length;
};

const generateUniqueId = () => {
    // Hàm tạo ID duy nhất
    return 'id-' + Math.random().toString(36).substr(2, 16);
};

module.exports = {
    formatDate,
    calculateAverage,
    generateUniqueId,
};