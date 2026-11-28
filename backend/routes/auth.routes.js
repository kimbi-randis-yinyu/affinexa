const express = require('express');
const router = express.Router();
const { register, login, getMe, logout } = require('../controllers/auth.controller');
const { protect } = require('../middlewares/auth.middleware');
const { authLimiter } = require('../middlewares/rateLimit');

// POST /api/auth/register — Create new account
router.post('/register', authLimiter, register);

// POST /api/auth/login — Login and get JWT
router.post('/login', authLimiter, login);

// GET /api/auth/me — Get current logged-in user
router.get('/me', protect, getMe);

// POST /api/auth/logout — Logout (client clears token)
router.post('/logout', protect, logout);

module.exports = router;
