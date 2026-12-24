const express = require('express');
const {
  register,
  login,
  refreshAccessToken,
  getProfile,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const {
  registerValidation,
  loginValidation,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);
router.post('/refresh', refreshAccessToken);
router.get('/profile', protect, getProfile);

module.exports = router;
