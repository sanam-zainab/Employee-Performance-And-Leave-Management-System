const express = require('express');
const router  = express.Router();
const { createReview, getReviews, acknowledgeReview, getReviewById } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getReviews)
  .post(authorize('admin', 'manager'), createReview);

router.get('/:id',                getReviewById);
router.put('/:id/acknowledge',    authorize('employee'), acknowledgeReview);

module.exports = router;
