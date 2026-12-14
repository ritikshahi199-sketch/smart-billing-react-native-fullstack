const express = require('express');
const router = express.Router();
const Invoice = require('../models/Invoice');
const Item = require('../models/Item');

// Get all invoices
router.get('/', async (req, res) => {
  try {
    const invoices = await Invoice.find().sort({ createdAt: -1 }).limit(100);
    res.json(invoices);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single invoice
router.get('/:id', async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    res.json(invoice);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create invoice & generate UPI / Receipt QR payload
router.post('/', async (req, res) => {
  try {
    const {
      customerName = 'Walk-in Customer',
      customerPhone = '',
      items = [],
      discount = 0,
      paymentMethod = 'UPI_QR'
    } = req.body;

    if (!items.length) {
      return res.status(400).json({ error: 'Cart cannot be empty' });
    }

    let subtotal = 0;
    let totalTax = 0;
    const processedItems = [];

    for (const entry of items) {
      const qty = Number(entry.quantity) || 1;
      const price = Number(entry.price) || 0;
      const taxRate = Number(entry.taxRate) || 0;

      const baseAmount = price * qty;
      const taxAmount = Number(((baseAmount * taxRate) / 100).toFixed(2));
      const lineTotal = Number((baseAmount + taxAmount).toFixed(2));

      subtotal += baseAmount;
      totalTax += taxAmount;

      processedItems.push({
        itemId: entry._id || entry.itemId,
        name: entry.name,
        sku: entry.sku || '',
        price,
        taxRate,
        quantity: qty,
        taxAmount,
        lineTotal
      });

      // Deduct stock if item exists in DB
      if (entry._id || entry.itemId) {
        await Item.findByIdAndUpdate(entry._id || entry.itemId, {
          $inc: { stock: -qty }
        });
      }
    }

    subtotal = Number(subtotal.toFixed(2));
    totalTax = Number(totalTax.toFixed(2));
    const grandTotal = Math.max(0, Number((subtotal + totalTax - Number(discount)).toFixed(2)));

    const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`;
    const upiId = process.env.UPI_ID || 'merchant@upi';
    const merchantName = encodeURIComponent(process.env.MERCHANT_NAME || 'Smart Store');

    // Standard UPI Payment QR URI + Invoice Ref
    const qrPayload = `upi://pay?pa=${upiId}&pn=${merchantName}&am=${grandTotal.toFixed(2)}&cu=INR&tn=${invoiceNumber}`;

    const invoice = new Invoice({
      invoiceNumber,
      customerName,
      customerPhone,
      items: processedItems,
      subtotal,
      totalTax,
      discount: Number(discount),
      grandTotal,
      paymentMethod,
      paymentStatus: 'PAID',
      qrPayload
    });

    await invoice.save();
    res.status(201).json(invoice);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
