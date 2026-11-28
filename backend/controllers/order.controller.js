const Order = require('../models/Order');
const Commission = require('../models/Commission');
const calculateCommission = require('../utils/calculateCommission');

// @desc    Create a new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res, next) => {
  try {
    const { items = [], affiliateCode } = req.body;
    if (!items.length) return res.status(400).json({ message: 'Order items are required' });
    const total = items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0);
    const order = await Order.create({ user: req.user._id, items, total, affiliateCode });

    let commission = null;
    if (affiliateCode) {
      const AffiliateLink = require('../models/AffiliateLink');
      const User = require('../models/User');
      const link = await AffiliateLink.findOne({ code: affiliateCode }).populate('product');
      if (link) {
        const owner = await User.findById(link.user);
        if (owner) {
          const rate = link.product?.commissionRate || 10;
          commission = await Commission.create({
            user: owner._id,
            order: order._id,
            amount: calculateCommission(total, rate),
            rate,
          });
        }
      }
    }
    res.status(201).json({ success: true, order, commission });
  } catch (error) { next(error); }
};

// @desc    Get current user's orders
// @route   GET /api/orders/my
// @access  Private
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) { next(error); }
};

// @desc    Get single order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }
    res.status(200).json({ success: true, order });
  } catch (error) { next(error); }
};

module.exports = { createOrder, getMyOrders, getOrderById };
