const Leave = require('../models/Leave');
const User  = require('../models/User');

// Helper: count working days between two dates (excludes weekends)
const countWorkingDays = (start, end) => {
  let count = 0;
  const current = new Date(start);
  while (current <= new Date(end)) {
    const day = current.getDay();
    if (day !== 0 && day !== 6) count++;
    current.setDate(current.getDate() + 1);
  }
  return count;
};

// @desc    Employee applies for leave
// @route   POST /api/leaves
// @access  Employee
const applyLeave = async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;
    const totalDays = countWorkingDays(startDate, endDate);

    if (totalDays <= 0) {
      return res.status(400).json({ message: 'Invalid date range' });
    }

    // Check leave balance
    const user = await User.findById(req.user._id);
    if (user.leaveBalance[leaveType] < totalDays) {
      return res.status(400).json({
        message: `Insufficient ${leaveType} leave balance. Available: ${user.leaveBalance[leaveType]} days`,
      });
    }

    const leave = await Leave.create({
      employee: req.user._id,
      leaveType, startDate, endDate, totalDays, reason,
      attachment: req.file ? req.file.path : '',
    });

    res.status(201).json(leave);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get leaves — scoped by role
// @route   GET /api/leaves
// @access  All roles (filtered by role)
const getLeaves = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'employee') {
      // Employees see only their own
      query.employee = req.user._id;
    } else if (req.user.role === 'manager') {
      // Managers see their team's leaves
      const teamIds = await User.find({ managerId: req.user._id }).distinct('_id');
      query.employee = { $in: teamIds };
    }
    // Admin sees all (no filter)

    const leaves = await Leave.find(query)
      .populate('employee', 'name email department')
      .populate('reviewedByManager', 'name')
      .populate('reviewedByAdmin', 'name')
      .sort({ createdAt: -1 });

    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Manager approves/rejects (first level)
// @route   PUT /api/leaves/:id/manager-review
// @access  Manager
const managerReview = async (req, res) => {
  try {
    const { action, comment } = req.body; // action: 'approve' | 'reject'
    const leave = await Leave.findById(req.params.id);

    if (!leave) return res.status(404).json({ message: 'Leave not found' });
    if (leave.status !== 'pending') {
      return res.status(400).json({ message: 'Leave is no longer pending' });
    }

    leave.reviewedByManager = req.user._id;
    leave.managerComment    = comment || '';
    leave.status = action === 'approve' ? 'manager_approved' : 'rejected';

    await leave.save();
    res.json(leave);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Admin final approval/rejection
// @route   PUT /api/leaves/:id/admin-review
// @access  Admin
const adminReview = async (req, res) => {
  try {
    const { action, comment } = req.body;
    const leave = await Leave.findById(req.params.id).populate('employee');

    if (!leave) return res.status(404).json({ message: 'Leave not found' });
    if (leave.status !== 'manager_approved') {
      return res.status(400).json({ message: 'Leave must be manager-approved first' });
    }

    leave.reviewedByAdmin = req.user._id;
    leave.adminComment    = comment || '';
    leave.status = action === 'approve' ? 'approved' : 'rejected';

    // Deduct leave balance if approved
    if (action === 'approve') {
      await User.findByIdAndUpdate(leave.employee._id, {
        $inc: { [`leaveBalance.${leave.leaveType}`]: -leave.totalDays },
      });
    }

    await leave.save();
    res.json(leave);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a pending leave (employee only)
// @route   DELETE /api/leaves/:id
// @access  Employee
const cancelLeave = async (req, res) => {
  try {
    const leave = await Leave.findOne({ _id: req.params.id, employee: req.user._id });

    if (!leave) return res.status(404).json({ message: 'Leave not found' });
    if (leave.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending leaves can be cancelled' });
    }

    await leave.deleteOne();
    res.json({ message: 'Leave cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { applyLeave, getLeaves, managerReview, adminReview, cancelLeave };
