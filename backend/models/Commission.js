const mongoose = require('mongoose');

const CommissionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  amount: { type: Number, required: true }, // Commission amount in currency
  rate: { type: Number }, // Rate applied, e.g. 10 for 10%
  status: { type: String, enum: ['pending', 'approved', 'paid', 'rejected'], default: 'pending' },
  paidAt: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Commission', CommissionSchema);
