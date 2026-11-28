const express = require('express');
const router = express.Router();
const { getMyCommissions, getTotalEarnings } = require('../controllers/commission.controller');
const { protect } = require('../middlewares/auth.middleware');

// GET /api/commissions — Get current user's commission history
router.get('/', protect, getMyCommissions);

// GET /api/commissions/total — Get total earnings summary
router.get('/total', protect, getTotalEarnings);

module.exports = router;
