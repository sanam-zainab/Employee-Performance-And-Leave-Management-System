const express = require('express');
const router  = express.Router();
const { getUsers, getUserById, createUser, updateUser, patchUser, deleteUser } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect); // All routes below require login

router.route('/')
  .get(authorize('admin', 'manager'), getUsers)
  .post(authorize('admin'), createUser);

router.route('/:id')
  .get(authorize('admin', 'manager'), getUserById)
  .put(authorize('admin'), updateUser)
  .patch(authorize('admin'), patchUser)
  .delete(authorize('admin'), deleteUser);

module.exports = router;
