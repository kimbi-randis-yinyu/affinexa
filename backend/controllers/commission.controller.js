const Commission = require('../models/Commission');

// @desc    Get current user's commissions
// @route   GET /api/commissions
// @access  Private
const getMyCommissions = async (req, res, next) => {
  try {
    const commissions = await Commission.find({ user: req.user._id }).populate('order').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: commissions.length, commissions });
  } catch (error) { next(error); }
};

// @desc    Get total earnings summary
// @route   GET /api/commissions/total
// @access  Private
const getTotalEarnings = async (req, res, next) => {
  try {
    const [summary] = await Commission.aggregate([
      { $match: { user: req.user._id } },
      { $group: {
        _id: null,
        paid: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, '$amount', 0] } },
        pending: { $sum: { $cond: [{ $in: ['$status', ['pending', 'approved']] }, '$amount', 0] } },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      } },
    ]);
    res.status(200).json({ success: true, data: summary || { paid: 0, pending: 0, total: 0, count: 0 } });
  } catch (error) { next(error); }
};

module.exports = { getMyCommissions, getTotalEarnings };
