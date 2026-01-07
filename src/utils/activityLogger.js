const ActivityLog = require('../models/ActivityLog');

/**
 * Helper để tạo activity log
 */
const logActivity = async ({ action, entityType, entityId, description, userId, userName, metadata }) => {
  try {
    await ActivityLog.createLog({
      action,
      entityType,
      entityId,
      description,
      userId,
      userName,
      metadata
    });
  } catch (error) {
    console.error('❌ Error logging activity:', error);
  }
};

/**
 * Lấy thời gian tương đối (2 giờ trước, 1 ngày trước, etc.)
 */
const getRelativeTime = (date) => {
  const now = new Date();
  const diff = now - new Date(date);
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);
  
  if (years > 0) return `${years} năm trước`;
  if (months > 0) return `${months} tháng trước`;
  if (days > 0) return `${days} ngày trước`;
  if (hours > 0) return `${hours} giờ trước`;
  if (minutes > 0) return `${minutes} phút trước`;
  return 'Vừa xong';
};

/**
 * Lấy badge style theo action type
 */
const getBadgeStyle = (action) => {
  const styles = {
    create: { bg: '#dbeafe', color: '#1e3a8a', text: 'Thêm mới' },
    update: { bg: '#d1fae5', color: '#065f46', text: 'Cập nhật' },
    delete: { bg: '#fee2e2', color: '#991b1b', text: 'Xóa' },
    login: { bg: '#e0e7ff', color: '#3730a3', text: 'Đăng nhập' },
    logout: { bg: '#f3f4f6', color: '#374151', text: 'Đăng xuất' },
    export: { bg: '#fef3c7', color: '#78350f', text: 'Xuất báo cáo' }
  };
  
  return styles[action] || { bg: '#f3f4f6', color: '#374151', text: 'Khác' };
};

module.exports = {
  logActivity,
  getRelativeTime,
  getBadgeStyle
};
