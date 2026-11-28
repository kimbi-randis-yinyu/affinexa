const User = require('../models/User');
const Order = require('../models/Order');
const Commission = require('../models/Commission');
const AffiliateLink = require('../models/AffiliateLink');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getProfile = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, user: req.user });
  } catch (error) { next(error); }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const allowed = {};
    if (req.body.name) allowed.name = req.body.name.trim();
    if (req.body.email) allowed.email = req.body.email.toLowerCase();
    if (req.body.password) {
      if (req.body.password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
      allowed.password = req.body.password;
    }
    Object.assign(req.user, allowed);
    await req.user.save();
    const user = await User.findById(req.user._id).select('-password');
    res.status(200).json({ success: true, user });
  } catch (error) { next(error); }
};

// @desc    Get dashboard stats for the user
// @route   GET /api/users/dashboard
// @access  Private
const getDashboard = async (req, res, next) => {
  try {
    const [orders, commissions, affiliateStats] = await Promise.all([
      Order.countDocuments({ user: req.user._id }),
      Commission.aggregate([
        { $match: { user: req.user._id } },
        { $group: {
          _id: null,
          total: { $sum: '$amount' },
          pending: { $sum: { $cond: [{ $in: ['$status', ['pending', 'approved']] }, '$amount', 0] } },
          paid: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, '$amount', 0] } },
        } },
      ]),
      AffiliateLink.aggregate([
        { $match: { user: req.user._id } },
        { $group: { _id: null, clicks: { $sum: '$clicks' }, conversions: { $sum: '$conversions' } } },
      ]),
    ]);
    res.status(200).json({
      success: true,
      data: {
        totalOrders: orders,
        ...(commissions[0] || { total: 0, pending: 0, paid: 0 }),
        ...(affiliateStats[0] || { clicks: 0, conversions: 0 }),
      },
    });
  } catch (error) { next(error); }
};

module.exports = { getProfile, updateProfile, getDashboard };
