const express = require('express');
const router = express.Router();
const {
  sendMessage,
  getInbox,
  getSent,
  markAsRead,
  getContacts,
  getUnreadCount,
} = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/contacts', getContacts);
router.get('/unread-count', getUnreadCount);
router.get('/inbox', getInbox);
router.get('/sent', getSent);
router.post('/', sendMessage);
router.put('/:id/read', markAsRead);

module.exports = router;
