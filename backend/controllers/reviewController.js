const PerformanceReview = require('../models/PerformanceReview');
const User = require('../models/User');

// @desc    Manager submits a review for an employee
// @route   POST /api/reviews
// @access  Manager, Admin
const createReview = async (req, res) => {
  try {
    const { employeeId, reviewPeriod, ratings, strengths, improvements, managerComments } = req.body;

    // Verify the employee exists
    const employee = await User.findById(employeeId);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    // Managers can only review their direct reports
    if (req.user.role === 'manager' && String(employee.managerId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only review your direct reports' });
    }

    const review = await PerformanceReview.create({
      employee: employeeId,
      reviewer: req.user._id,
      reviewPeriod, ratings, strengths, improvements, managerComments,
    });

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get reviews — scoped by role
// @route   GET /api/reviews
// @access  All roles
const getReviews = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'employee') {
      query.employee = req.user._id;
    } else if (req.user.role === 'manager') {
      const teamIds = await User.find({ managerId: req.user._id }).distinct('_id');
      query.employee = { $in: teamIds };
    }

    const reviews = await PerformanceReview.find(query)
      .populate('employee', 'name email department designation')
      .populate('reviewer',  'name role')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Employee acknowledges their review
// @route   PUT /api/reviews/:id/acknowledge
// @access  Employee
const acknowledgeReview = async (req, res) => {
  try {
    const review = await PerformanceReview.findOne({
      _id: req.params.id,
      employee: req.user._id,
    });

    if (!review) return res.status(404).json({ message: 'Review not found' });

    review.acknowledgedByEmployee = true;
    await review.save();
    res.json({ message: 'Review acknowledged', review });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get a single review
// @route   GET /api/reviews/:id
// @access  All roles
const getReviewById = async (req, res) => {
  try {
    const review = await PerformanceReview.findById(req.params.id)
      .populate('employee', 'name email department designation')
      .populate('reviewer',  'name role');

    if (!review) return res.status(404).json({ message: 'Review not found' });
    res.json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createReview, getReviews, acknowledgeReview, getReviewById };
