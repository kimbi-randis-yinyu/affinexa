const Subscription = require('../models/Subscription');

// @desc    Get all subscriptions
// @route   GET /api/subscriptions
// @access  Public
const getAllSubscriptions = async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.query.category) filter.category = req.query.category;
    const subscriptions = await Subscription.find(filter).sort({ price: 1 });
    res.status(200).json({ success: true, count: subscriptions.length, subscriptions });
  } catch (error) { next(error); }
};

const getSubscriptionById = async (req, res, next) => {
  try {
    const subscription = await Subscription.findOne({ _id: req.params.id, isActive: true });
    if (!subscription) return res.status(404).json({ message: 'Subscription not found' });
    res.status(200).json({ success: true, subscription });
  } catch (error) { next(error); }
};

const createSubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.create(req.body);
    res.status(201).json({ success: true, subscription });
  } catch (error) { next(error); }
};

const updateSubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!subscription) return res.status(404).json({ message: 'Subscription not found' });
    res.status(200).json({ success: true, subscription });
  } catch (error) { next(error); }
};

const deleteSubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!subscription) return res.status(404).json({ message: 'Subscription not found' });
    res.status(200).json({ success: true, message: 'Subscription deleted' });
  } catch (error) { next(error); }
};

module.exports = { getAllSubscriptions, getSubscriptionById, createSubscription, updateSubscription, deleteSubscription };
