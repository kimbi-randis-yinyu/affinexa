const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getDashboard } = require('../controllers/user.controller');
const { protect } = require('../middlewares/auth.middleware');

// GET /api/users/profile — Get user profile
router.get('/profile', protect, getProfile);

// PUT /api/users/profile — Update user profile
router.put('/profile', protect, updateProfile);

// GET /api/users/dashboard — Get dashboard stats (earnings, orders, links)
router.get('/dashboard', protect, getDashboard);

module.exports = router;
