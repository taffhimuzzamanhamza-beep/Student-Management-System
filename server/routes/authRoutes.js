const express = require('express');
const { registerUser, loginUser, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// POST /api/auth/register - Register a new user
router.post('/register', registerUser);

// POST /api/auth/login - Log in and receive JWT
router.post('/login', loginUser);

// GET /api/auth/me - Get logged-in user info
router.get('/me', protect, getMe);

module.exports = router;
