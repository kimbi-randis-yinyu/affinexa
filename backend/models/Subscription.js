const mongoose = require('mongoose');

const SubscriptionSchema = new mongoose.Schema({
  name: { type: String, required: true }, // e.g. 'Netflix Standard'
  provider: { type: String, required: true }, // e.g. 'Netflix', 'Canal+', 'ChatGPT Plus'
  description: { type: String },
  price: { type: Number, required: true }, // Price charged to customer
  duration: { type: Number, required: true, default: 30 }, // Duration in days
  imageUrl: { type: String },
  commissionRate: { type: Number, required: true }, // Your margin percentage
  category: { type: String, enum: ['streaming', 'ai', 'music', 'gaming', 'other'], default: 'other' },
  features: [{ type: String }], // List of features displayed on the card
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Subscription', SubscriptionSchema);
