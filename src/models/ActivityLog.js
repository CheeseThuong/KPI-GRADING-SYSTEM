const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true,
    enum: ['create', 'update', 'delete', 'login', 'logout', 'export']
  },
  entityType: {
    type: String,
    required: true,
    enum: ['lecturer', 'kpi', 'grade', 'user', 'report']
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'entityType'
  },
  description: {
    type: String,
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  userName: {
    type: String
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

// Index để tìm kiếm nhanh
activityLogSchema.index({ createdAt: -1 });
activityLogSchema.index({ entityType: 1, createdAt: -1 });

// Static method để tạo log
activityLogSchema.statics.createLog = async function(data) {
  try {
    const log = new this(data);
    await log.save();
    return log;
  } catch (error) {
    console.error('Error creating activity log:', error);
  }
};

// Static method để lấy hoạt động gần đây
activityLogSchema.statics.getRecentActivities = async function(limit = 10) {
  try {
    return await this.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
  } catch (error) {
    console.error('Error fetching recent activities:', error);
    return [];
  }
};

module.exports = mongoose.model('ActivityLog', activityLogSchema);
