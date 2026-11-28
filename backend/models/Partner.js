const mongoose = require('mongoose');

const PartnerSchema = new mongoose.Schema({
  companyName: { type: String, required: true },
  website: { type: String },
  email: { type: String },
  commissionRate: { type: Number, required: true, default: 10 }, // percentage, e.g. 10 = 10%
  isActive: { type: Boolean, default: true },
  logoUrl: { type: String },
  description: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Partner', PartnerSchema);
