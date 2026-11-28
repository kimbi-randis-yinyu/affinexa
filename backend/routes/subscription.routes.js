const express = require('express');
const router = express.Router();
const { getAllSubscriptions, getSubscriptionById, createSubscription, updateSubscription, deleteSubscription } = require('../controllers/subscription.controller');
const { protect } = require('../middlewares/auth.middleware');
const { adminOnly } = require('../middlewares/admin.middleware');

// GET /api/subscriptions — List all subscriptions (public)
router.get('/', getAllSubscriptions);

// GET /api/subscriptions/:id — Get single subscription (public)
router.get('/:id', getSubscriptionById);

// POST /api/subscriptions — Create subscription (admin only)
router.post('/', protect, adminOnly, createSubscription);

// PUT /api/subscriptions/:id — Update subscription (admin only)
router.put('/:id', protect, adminOnly, updateSubscription);

// DELETE /api/subscriptions/:id — Delete subscription (admin only)
router.delete('/:id', protect, adminOnly, deleteSubscription);

module.exports = router;
