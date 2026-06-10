const User = require('../models/User');

// @desc    Get all users (admin) or team members (manager)
// @route   GET /api/users
// @access  Admin, Manager
const getUsers = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'manager') {
      query.managerId = req.user._id;
    }

    const users = await User.find(query)
      .populate('managerId', 'name email')
      .select('-password')
      .sort({ name: 1 });

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Admin, Manager
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('managerId', 'name email')
      .select('-password');

    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new employee (admin only)
// @route   POST /api/users
// @access  Admin
const createUser = async (req, res) => {
  try {
    const { name, email, password, role, department, designation, managerId } = req.body;

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already exists' });

    const user = await User.create({ name, email, password, role, department, designation, managerId });
    res.status(201).json({ message: 'Record created successfully', user: { ...user.toObject(), password: undefined } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user details
// @route   PUT /api/users/:id
// @access  Admin
const updateUser = async (req, res) => {
  try {
    const { password, ...rest } = req.body; // Don't allow password update here
    const user = await User.findByIdAndUpdate(req.params.id, rest, {
      new: true,
      runValidators: true,
    }).select('-password');

    if (!user) return res.status(404).json({ message: 'Record not found' });
    res.json({ message: 'Record updated successfully', user });
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong. Please try again later.' });
  }
};

// @desc    Partially update user (PATCH — only specific fields)
// @route   PATCH /api/users/:id
// @access  Admin
const patchUser = async (req, res) => {
  try {
    const allowed = ['department', 'designation', 'managerId', 'leaveBalance', 'isActive'];
    const updates = {};

    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'Invalid input data. No valid fields to update.' });
    }

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    if (!user) return res.status(404).json({ message: 'Record not found' });
    res.json({ message: 'Record updated successfully', user });
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong. Please try again later.' });
  }
};

// @desc    Deactivate user (soft delete)
// @route   DELETE /api/users/:id
// @access  Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: 'Record not found' });
    res.json({ message: 'Record deactivated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getUsers, getUserById, createUser, updateUser, patchUser, deleteUser };
