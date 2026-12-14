const mongoose = require('mongoose');

const invoiceItemSchema = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
  name: { type: String, required: true },
  sku: { type: String },
  price: { type: Number, required: true },
  taxRate: { type: Number, default: 0 },
  quantity: { type: Number, required: true, min: 1 },
  taxAmount: { type: Number, required: true },
  lineTotal: { type: Number, required: true }
});

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true },
    customerName: { type: String, default: 'Walk-in Customer' },
    customerPhone: { type: String, default: '' },
    items: [invoiceItemSchema],
    subtotal: { type: Number, required: true },
    totalTax: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    grandTotal: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['UPI_QR', 'CASH', 'CARD'], default: 'UPI_QR' },
    paymentStatus: { type: String, enum: ['PAID', 'PENDING'], default: 'PAID' },
    qrPayload: { type: String, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Invoice', invoiceSchema);
