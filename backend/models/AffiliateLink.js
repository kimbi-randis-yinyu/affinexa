const mongoose = require('mongoose');

const AffiliateLinkSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' }, // Optional: link to specific product
  code: { type: String, required: true, unique: true }, // Unique tracking code
  clicks: { type: Number, default: 0 },
  conversions: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('AffiliateLink', AffiliateLinkSchema);
