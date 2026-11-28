const express = require('express');
const router = express.Router();
const { createOrder, getMyOrders, getOrderById } = require('../controllers/order.controller');
const { protect } = require('../middlewares/auth.middleware');

// POST /api/orders — Place a new order
router.post('/', protect, createOrder);

// GET /api/orders/my — Get current user's order history
router.get('/my', protect, getMyOrders);

// GET /api/orders/:id — Get a specific order detail
router.get('/:id', protect, getOrderById);

module.exports = router;
