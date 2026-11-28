const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    itemType: { type: String, enum: ['product', 'subscription'], required: true },
    item: { type: mongoose.Schema.Types.ObjectId, refPath: 'items.itemType' },
    name: String,
    price: Number,
    quantity: { type: Number, default: 1 },
  }],
  total: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'paid', 'cancelled', 'refunded'], default: 'pending' },
  stripePaymentIntentId: { type: String },
  affiliateCode: { type: String }, // If order came through affiliate link
}, { timestamps: true });

module.exports = mongoose.model('Order', OrderSchema);
