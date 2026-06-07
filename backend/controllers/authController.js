const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Generate JWT token
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

// @desc    Register a new user (admin only in production)
// @route   POST /api/auth/register
// @access  Public (lock this down after first admin is created)
const register = async (req, res) => {
  try {
    const { name, email, password, role, department, designation, managerId } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const user = await User.create({
      name, email, password, role,
      department, designation, managerId,
    });

    res.status(201).json({
      _id:        user._id,
      name:       user.name,
      email:      user.email,
      role:       user.role,
      department: user.department,
      token:      generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Explicitly select password (it's excluded by default)
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated. Contact admin.' });
    }

    res.json({
      _id:          user._id,
      name:         user.name,
      email:        user.email,
      role:         user.role,
      department:   user.department,
      designation:  user.designation,
      leaveBalance: user.leaveBalance,
      token:        generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged-in user's profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  const user = await User.findById(req.user._id).populate('managerId', 'name email');
  res.json(user);
};

module.exports = { register, login, getMe };
