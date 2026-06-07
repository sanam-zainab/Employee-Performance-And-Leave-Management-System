const Attendance = require('../models/Attendance');
const User = require('../models/User');

const startOfDay = (dateStr) => {
  const d = new Date(dateStr);
  d.setHours(0, 0, 0, 0);
  return d;
};

// @desc    Mark attendance for team members
// @route   POST /api/attendance
// @access  Manager, Admin
const markAttendance = async (req, res) => {
  try {
    const { employeeId, date, status, note } = req.body;
    const employee = await User.findById(employeeId);

    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    if (req.user.role === 'manager' && String(employee.managerId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only mark attendance for your team' });
    }

    const attendance = await Attendance.findOneAndUpdate(
      { employee: employeeId, date: startOfDay(date) },
      { status, note: note || '', markedBy: req.user._id },
      { new: true, upsert: true, runValidators: true }
    ).populate('employee', 'name email department');

    res.status(201).json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Bulk mark attendance for a date
// @route   POST /api/attendance/bulk
// @access  Manager, Admin
const bulkMarkAttendance = async (req, res) => {
  try {
    const { date, records } = req.body;

    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ message: 'Records array is required' });
    }

    const day = startOfDay(date);
    const results = [];

    for (const record of records) {
      const employee = await User.findById(record.employeeId);
      if (!employee) continue;

      if (req.user.role === 'manager' && String(employee.managerId) !== String(req.user._id)) {
        continue;
      }

      const attendance = await Attendance.findOneAndUpdate(
        { employee: record.employeeId, date: day },
        { status: record.status, note: record.note || '', markedBy: req.user._id },
        { new: true, upsert: true, runValidators: true }
      ).populate('employee', 'name email department');

      results.push(attendance);
    }

    res.status(201).json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get attendance records — scoped by role
// @route   GET /api/attendance
// @access  All roles
const getAttendance = async (req, res) => {
  try {
    const { date, month, year } = req.query;
    let query = {};

    if (req.user.role === 'employee') {
      query.employee = req.user._id;
    } else if (req.user.role === 'manager') {
      const teamIds = await User.find({ managerId: req.user._id }).distinct('_id');
      query.employee = { $in: teamIds };
    }

    if (date) {
      query.date = startOfDay(date);
    } else if (month && year) {
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 0, 23, 59, 59);
      query.date = { $gte: start, $lte: end };
    }

    const records = await Attendance.find(query)
      .populate('employee', 'name email department designation')
      .populate('markedBy', 'name')
      .sort({ date: -1 });

    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Attendance summary stats
// @route   GET /api/attendance/summary
// @access  All roles
const getAttendanceSummary = async (req, res) => {
  try {
    const { month, year } = req.query;
    const m = parseInt(month) || new Date().getMonth() + 1;
    const y = parseInt(year) || new Date().getFullYear();

    let employeeFilter = {};
    if (req.user.role === 'employee') {
      employeeFilter = { _id: req.user._id };
    } else if (req.user.role === 'manager') {
      employeeFilter = { managerId: req.user._id };
    }

    const employees = await User.find({ ...employeeFilter, role: 'employee', isActive: true });
    const start = new Date(y, m - 1, 1);
    const end = new Date(y, m, 0, 23, 59, 59);

    const records = await Attendance.find({
      employee: { $in: employees.map(e => e._id) },
      date: { $gte: start, $lte: end },
    });

    const summary = {
      present: records.filter(r => r.status === 'present').length,
      absent: records.filter(r => r.status === 'absent').length,
      late: records.filter(r => r.status === 'late').length,
      halfDay: records.filter(r => r.status === 'half-day').length,
      total: records.length,
    };

    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { markAttendance, bulkMarkAttendance, getAttendance, getAttendanceSummary };
