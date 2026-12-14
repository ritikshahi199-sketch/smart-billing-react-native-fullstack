const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, unique: true, trim: true },
    category: { type: String, default: 'General', trim: true },
    price: { type: Number, required: true, min: 0 },
    taxRate: { type: Number, default: 0, min: 0 }, // GST % e.g., 5, 12, 18
    stock: { type: Number, default: 100, min: 0 },
    unit: { type: String, default: 'pcs' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Item', itemSchema);
