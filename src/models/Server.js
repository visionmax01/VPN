const mongoose = require('mongoose');

const serverSchema = new mongoose.Schema({
  country: { type: String, required: true },
  city: { type: String, required: true },
  publicKey: { type: String, required: true },
  endpoint: { type: String, required: true },
  allowedIPs: { type: String, default: '0.0.0.0/0' },
  dns: { type: String, default: '1.1.1.1' },
  clientAddress: { type: String, default: '10.0.0.2/24' },
  load: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Server', serverSchema);
