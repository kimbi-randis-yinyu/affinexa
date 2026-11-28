const User = require('../models/User');
const Order = require('../models/Order');
const Commission = require('../models/Commission');
const Product = require('../models/Product');
const Subscription = require('../models/Subscription');

// @desc    Get platform-wide stats
// @route   GET /api/admin/stats
// @access  Admin
const getStats = async (req, res, next) => {
  try {
    const [totalUsers, totalOrders, revenue, commissionsPaid] = await Promise.all([
      User.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
      Commission.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    ]);
    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalOrders,
        totalRevenue: revenue[0]?.total || 0,
        totalCommissionsPaid: commissionsPaid[0]?.total || 0,
      },
    });
  } catch (error) { next(error); }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Admin
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, users });
  } catch (error) { next(error); }
};

// @desc    Get all orders
// @route   GET /api/admin/orders
// @access  Admin
const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().populate('user', 'name email affiliateCode').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) { next(error); }
};

// @desc    Update commission status (approve/reject/paid)
// @route   PUT /api/admin/commissions/:id
// @access  Admin
const updateCommissionStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['pending', 'approved', 'paid', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid commission status' });
    }
    const commission = await Commission.findById(req.params.id);
    if (!commission) return res.status(404).json({ message: 'Commission not found' });
    if (status === 'paid' && commission.status !== 'paid') {
      await User.findByIdAndUpdate(commission.user, { $inc: { balance: commission.amount } });
      commission.paidAt = new Date();
    }
    commission.status = status;
    await commission.save();
    res.status(200).json({ success: true, commission });
  } catch (error) { next(error); }
};

module.exports = { getStats, getAllUsers, getAllOrders, updateCommissionStatus };
