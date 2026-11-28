const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  imageUrl: { type: String },
  affiliateUrl: { type: String, required: true }, // Link to partner shop
  commissionRate: { type: Number, required: true }, // percentage
  partner: { type: mongoose.Schema.Types.ObjectId, ref: 'Partner' },
  category: { type: String },
  isActive: { type: Boolean, default: true },
  tags: [{ type: String }],
}, { timestamps: true });

module.exports = mongoose.model('Product', ProductSchema);
