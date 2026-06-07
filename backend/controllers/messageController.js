const Message = require('../models/Message');
const User = require('../models/User');

// @desc    Send a message
// @route   POST /api/messages
// @access  All roles
const sendMessage = async (req, res) => {
  try {
    const { receiverId, subject, body } = req.body;

    const receiver = await User.findById(receiverId);
    if (!receiver || !receiver.isActive) {
      return res.status(404).json({ message: 'Receiver not found' });
    }

    const message = await Message.create({
      sender: req.user._id,
      receiver: receiverId,
      subject,
      body,
    });

    const populated = await Message.findById(message._id)
      .populate('sender', 'name email role')
      .populate('receiver', 'name email role');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get inbox messages
// @route   GET /api/messages/inbox
// @access  All roles
const getInbox = async (req, res) => {
  try {
    const messages = await Message.find({ receiver: req.user._id })
      .populate('sender', 'name email role')
      .populate('receiver', 'name email role')
      .sort({ createdAt: -1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get sent messages
// @route   GET /api/messages/sent
// @access  All roles
const getSent = async (req, res) => {
  try {
    const messages = await Message.find({ sender: req.user._id })
      .populate('sender', 'name email role')
      .populate('receiver', 'name email role')
      .sort({ createdAt: -1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark message as read
// @route   PUT /api/messages/:id/read
// @access  All roles
const markAsRead = async (req, res) => {
  try {
    const message = await Message.findOne({
      _id: req.params.id,
      receiver: req.user._id,
    });

    if (!message) return res.status(404).json({ message: 'Message not found' });

    message.read = true;
    message.readAt = new Date();
    await message.save();

    res.json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get contacts for messaging
// @route   GET /api/messages/contacts
// @access  All roles
const getContacts = async (req, res) => {
  try {
    let contacts = [];

    if (req.user.role === 'admin') {
      contacts = await User.find({ _id: { $ne: req.user._id }, isActive: true })
        .select('name email role department')
        .sort({ name: 1 });
    } else if (req.user.role === 'manager') {
      const team = await User.find({ managerId: req.user._id, isActive: true })
        .select('name email role department');
      const admins = await User.find({ role: 'admin', isActive: true })
        .select('name email role department');
      contacts = [...team, ...admins];
    } else {
      const manager = req.user.managerId
        ? await User.findById(req.user.managerId).select('name email role department')
        : null;
      const admins = await User.find({ role: 'admin', isActive: true })
        .select('name email role department');
      contacts = manager ? [manager, ...admins] : admins;
    }

    res.json(contacts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Unread message count
// @route   GET /api/messages/unread-count
// @access  All roles
const getUnreadCount = async (req, res) => {
  try {
    const count = await Message.countDocuments({ receiver: req.user._id, read: false });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { sendMessage, getInbox, getSent, markAsRead, getContacts, getUnreadCount };
