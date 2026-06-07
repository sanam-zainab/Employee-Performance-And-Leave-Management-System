const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    leaveType: {
      type: String,
      enum: ['casual', 'sick', 'annual'],
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    // Auto-calculated from start/end
    totalDays: {
      type: Number,
      required: true,
    },
    reason: {
      type: String,
      required: [true, 'Reason is required'],
      trim: true,
    },
    // Workflow: pending → manager_approved → approved / rejected
    status: {
      type: String,
      enum: ['pending', 'manager_approved', 'approved', 'rejected'],
      default: 'pending',
    },
    // Manager who first reviews the request
    reviewedByManager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    managerComment: {
      type: String,
      default: '',
    },
    // Admin/HR who makes final decision
    reviewedByAdmin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    adminComment: {
      type: String,
      default: '',
    },
    // Optional supporting document path
    attachment: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Leave', leaveSchema);
