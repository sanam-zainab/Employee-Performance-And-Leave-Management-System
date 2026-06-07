const express = require('express');
const router  = express.Router();
const multer  = require('multer');
const { applyLeave, getLeaves, managerReview, adminReview, cancelLeave } = require('../controllers/leaveController');
const { protect, authorize } = require('../middleware/auth');

// Multer setup for leave attachments
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename:    (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

router.use(protect);

router.route('/')
  .get(getLeaves)
  .post(authorize('employee'), upload.single('attachment'), applyLeave);

router.put('/:id/manager-review', authorize('manager'), managerReview);
router.put('/:id/admin-review',   authorize('admin'),   adminReview);
router.delete('/:id',             authorize('employee'), cancelLeave);

module.exports = router;
