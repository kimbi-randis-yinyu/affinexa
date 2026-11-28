const express = require('express');
const router = express.Router();
const { getStats, getAllUsers, getAllOrders, updateCommissionStatus } = require('../controllers/admin.controller');
const { protect } = require('../middlewares/auth.middleware');
const { adminOnly } = require('../middlewares/admin.middleware');

// All admin routes require auth + admin role
router.use(protect, adminOnly);

// GET /api/admin/stats — Platform-wide stats
router.get('/stats', getStats);

// GET /api/admin/users — List all users
router.get('/users', getAllUsers);

// GET /api/admin/orders — List all orders
router.get('/orders', getAllOrders);

// PUT /api/admin/commissions/:id — Approve or reject commission
router.put('/commissions/:id', updateCommissionStatus);

module.exports = router;
