const express = require('express');
const router = express.Router();
const { createCheckoutSession, stripeWebhook } = require('../controllers/payment.controller');
const { protect } = require('../middlewares/auth.middleware');

// POST /api/payment/checkout — Create Stripe checkout session
router.post('/checkout', protect, createCheckoutSession);

// POST /api/payment/webhook — Stripe webhook (raw body needed)
router.post('/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

module.exports = router;
