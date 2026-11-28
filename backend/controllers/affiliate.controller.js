const AffiliateLink = require('../models/AffiliateLink');
const Product = require('../models/Product');
const generateAffiliateCode = require('../utils/generateAffiliateCode');

// @desc    Track a click on an affiliate link and redirect
// @route   GET /api/affiliate/track/:code
// @access  Public
const trackClick = async (req, res, next) => {
  try {
    const { code } = req.params;
    const link = await AffiliateLink.findOne({ code, isActive: true }).populate('product');
    if (!link) return res.status(404).json({ message: 'Affiliate link not found' });
    link.clicks += 1;
    await link.save();
    if (link.product?.affiliateUrl) return res.redirect(link.product.affiliateUrl);
    res.redirect('/frontend/pages/products.html');
  } catch (error) { next(error); }
};

// @desc    Generate a new affiliate link for a product
// @route   POST /api/affiliate/generate
// @access  Private
const generateLink = async (req, res, next) => {
  try {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ message: 'productId is required' });
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    let link = await AffiliateLink.findOne({ user: req.user._id, product: productId });
    if (!link) link = await AffiliateLink.create({ user: req.user._id, product: productId, code: generateAffiliateCode() });
    res.status(200).json({ success: true, link, code: link.code });
  } catch (error) { next(error); }
};

// @desc    Get current user's affiliate links
// @route   GET /api/affiliate/my-links
// @access  Private
const getMyLinks = async (req, res, next) => {
  try {
    const links = await AffiliateLink.find({ user: req.user._id }).populate('product').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: links.length, links });
  } catch (error) { next(error); }
};

module.exports = { trackClick, generateLink, getMyLinks };
