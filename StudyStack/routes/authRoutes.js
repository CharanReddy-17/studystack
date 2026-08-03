const express = require('express');
const {
  register,
  login,
  getUsers,
  getUserById,
  updateUser,
  deleteUser
} = require('../controllers/authController');
const { protect, requireInstructor } = require('../middlewares/auth');
const { validateRegister, validateLogin } = require('../middlewares/validate');

const router = express.Router();

// Public auth routes
router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);

// User management (instructor only)
router.get('/', protect, requireInstructor, getUsers);
router.get('/:id', protect, requireInstructor, getUserById);
router.put('/:id', protect, requireInstructor, updateUser);
router.delete('/:id', protect, requireInstructor, deleteUser);

module.exports = router;
