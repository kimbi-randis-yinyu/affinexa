const Stripe = require('stripe');
const mongoose = require('mongoose');
const stripeKey = process.env.STRIPE_SECRET_KEY;
const stripe = stripeKey && !stripeKey.includes('your_stripe_secret_key')
  ? new Stripe(stripeKey)
  : null;
const Order = require('../models/Order');
const Commission = require('../models/Commission');
const Product = require('../models/Product');
const Subscription = require('../models/Subscription');

// @desc    Create a Stripe checkout session
// @route   POST /api/payment/checkout
// @access  Private
const createCheckoutSession = async (req, res, next) => {
  try {
    const { items, affiliateCode } = req.body;
    if (!Array.isArray(items) || !items.length) {
      return res.status(400).json({ message: 'Checkout items are required' });
    }
    if (!stripe) return res.status(503).json({ message: 'Stripe is not configured on the server' });

    const resolvedItems = await Promise.all(items.map(async item => {
      const { itemType, item: itemId } = item;
      const quantity = Number(item.quantity || 1);
      if (!['product', 'subscription'].includes(itemType) ||
          !mongoose.Types.ObjectId.isValid(itemId) ||
          !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
        return null;
      }

      const Model = itemType === 'product' ? Product : Subscription;
      const catalogItem = await Model.findOne({ _id: itemId, isActive: true }).select('name price');
      if (!catalogItem || !Number.isFinite(catalogItem.price) || catalogItem.price <= 0) return null;

      return {
        itemType,
        item: catalogItem._id,
        name: catalogItem.name,
        price: catalogItem.price,
        quantity,
      };
    }));

    if (resolvedItems.some(item => !item)) {
      return res.status(400).json({ message: 'One or more selected offers are no longer available' });
    }

    const lineItems = resolvedItems.map(item => ({
      quantity: item.quantity,
      price_data: {
        currency: 'usd',
        unit_amount: Math.round(item.price * 100),
        product_data: { name: item.name },
      },
    }));
    const total = resolvedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = await Order.create({
      user: req.user._id,
      items: resolvedItems,
      total,
      affiliateCode,
      status: 'pending',
    });
    let session;
    try {
      session = await stripe.checkout.sessions.create({
        mode: 'payment',
        payment_method_types: ['card'],
        line_items: lineItems,
        success_url: `${process.env.FRONTEND_URL || 'http://127.0.0.1:5000'}/frontend/pages/dashboard.html?payment=success`,
        cancel_url: `${process.env.FRONTEND_URL || 'http://127.0.0.1:5000'}/frontend/pages/checkout.html`,
        metadata: { orderId: order._id.toString(), affiliateCode: affiliateCode || '' },
      });
    } catch (error) {
      await order.deleteOne();
      throw error;
    }
    res.status(200).json({ success: true, url: session.url, sessionId: session.id, order });
  } catch (error) { next(error); }
};

// @desc    Handle Stripe webhook (payment confirmed)
// @route   POST /api/payment/webhook
// @access  Stripe only
const stripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  if (!stripe) return res.status(503).send('Stripe is not configured');
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  if (event.type === 'checkout.session.completed') {
    const orderId = event.data.object.metadata?.orderId;
    if (orderId) {
      await Order.findByIdAndUpdate(orderId, {
        status: 'paid',
        stripePaymentIntentId: event.data.object.payment_intent,
      });
      await Commission.updateMany({ order: orderId, status: 'pending' }, { status: 'approved' });
    }
  }
  res.json({ received: true });
};

module.exports = { createCheckoutSession, stripeWebhook };
