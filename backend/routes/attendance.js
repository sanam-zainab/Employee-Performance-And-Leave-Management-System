const express = require('express');
const router = express.Router();
const {
  markAttendance,
  bulkMarkAttendance,
  getAttendance,
  getAttendanceSummary,
} = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/summary', getAttendanceSummary);
router.get('/', getAttendance);
router.post('/bulk', authorize('admin', 'manager'), bulkMarkAttendance);
router.post('/', authorize('admin', 'manager'), markAttendance);

module.exports = router;
