const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const INVOICES_FILE = path.join(__dirname, 'invoices.json');

const ROOFTALE_MENU = [
  { _id: "1", code: "1", name: "Margherita Pizza (Small)", category: "Pizza", price: 89 },
  { _id: "2", code: "1M", name: "Margherita Pizza (Medium)", category: "Pizza", price: 189 },
  { _id: "3", code: "2", name: "Onion Pizza (Small)", category: "Pizza", price: 89 },
  { _id: "4", code: "2M", name: "Onion Pizza (Medium)", category: "Pizza", price: 189 },
  { _id: "5", code: "3", name: "Tomato Pizza (Small)", category: "Pizza", price: 89 },
  { _id: "6", code: "3M", name: "Tomato Pizza (Medium)", category: "Pizza", price: 189 },
  { _id: "7", code: "4", name: "Capsicum Pizza (Small)", category: "Pizza", price: 89 },
  { _id: "8", code: "4M", name: "Capsicum Pizza (Medium)", category: "Pizza", price: 189 },
  { _id: "9", code: "5", name: "Exotica Pizza (Small)", category: "Pizza", price: 149 },
  { _id: "10", code: "5M", name: "Exotica Pizza (Medium)", category: "Pizza", price: 249 },
  { _id: "11", code: "6", name: "Golden Corn Pizza (Small)", category: "Pizza", price: 149 },
  { _id: "12", code: "6M", name: "Golden Corn Pizza (Medium)", category: "Pizza", price: 249 },
  { _id: "13", code: "7", name: "Paneer Pizza (Small)", category: "Pizza", price: 149 },
  { _id: "14", code: "7M", name: "Paneer Pizza (Medium)", category: "Pizza", price: 249 },
  { _id: "15", code: "8", name: "Peri Peri Paneer Pizza (Small)", category: "Pizza", price: 159 },
  { _id: "16", code: "8M", name: "Peri Peri Paneer Pizza (Medium)", category: "Pizza", price: 259 },
  { _id: "17", code: "9", name: "Overloaded Pizza (Small)", category: "Pizza", price: 159 },
  { _id: "18", code: "9M", name: "Overloaded Pizza (Medium)", category: "Pizza", price: 259 },
  { _id: "19", code: "10", name: "Cheese Burst Pizza (Small)", category: "Pizza", price: 159 },
  { _id: "20", code: "10M", name: "Cheese Burst Pizza (Medium)", category: "Pizza", price: 259 },
  { _id: "21", code: "11", name: "Aloo Tikki Burger", category: "Burger", price: 39 },
  { _id: "22", code: "12", name: "Classic Veg Burger", category: "Burger", price: 49 },
  { _id: "23", code: "13", name: "Veg Cheese Burger", category: "Burger", price: 69 },
  { _id: "24", code: "14", name: "Paneer Burger", category: "Burger", price: 89 },
  { _id: "25", code: "15", name: "Mushroom Cheese Burger", category: "Burger", price: 89 },
  { _id: "26", code: "16", name: "Veg Sandwich", category: "Sandwiches", price: 89 },
  { _id: "27", code: "17", name: "Veg Cheese Sandwich", category: "Sandwiches", price: 119 },
  { _id: "28", code: "18", name: "Veg Corn Cheese Sandwich", category: "Sandwiches", price: 149 },
  { _id: "29", code: "19", name: "Paneer Masala Sandwich", category: "Sandwiches", price: 149 },
  { _id: "30", code: "20", name: "Mushroom Cheese Sandwich", category: "Sandwiches", price: 149 },
  { _id: "31", code: "21", name: "Poha", category: "Quick Bites", price: 40 },
  { _id: "32", code: "22", name: "Corn Chat", category: "Quick Bites", price: 60 },
  { _id: "33", code: "23", name: "Peri Peri Fries", category: "Quick Bites", price: 120 },
  { _id: "34", code: "24", name: "Salted Fries", category: "Quick Bites", price: 80 },
  { _id: "35", code: "25", name: "Pav Bhaji", category: "Quick Bites", price: 100 },
  { _id: "36", code: "26A", name: "Crispy Corn", category: "Quick Bites", price: 100 },
  { _id: "37", code: "26", name: "Arrabbiata Red Sauce Pasta (Half)", category: "Pasta", price: 120 },
  { _id: "38", code: "26F", name: "Arrabbiata Red Sauce Pasta (Full)", category: "Pasta", price: 200 },
  { _id: "39", code: "27", name: "Alfredo White Sauce Pasta (Half)", category: "Pasta", price: 120 },
  { _id: "40", code: "27F", name: "Alfredo White Sauce Pasta (Full)", category: "Pasta", price: 200 },
  { _id: "41", code: "28", name: "Pink Sauce Pasta (Half)", category: "Pasta", price: 155 },
  { _id: "42", code: "28F", name: "Pink Sauce Pasta (Full)", category: "Pasta", price: 210 },
  { _id: "43", code: "29", name: "Add Garlic Bread 2 Pcs", category: "Pasta", price: 20 },
  { _id: "44", code: "30", name: "Extra Cheese", category: "Pasta", price: 30 },
  { _id: "45", code: "31", name: "Cheese Garlic Bread (2 Pcs)", category: "Garlic Bread", price: 79 },
  { _id: "46", code: "32", name: "Veg Cheese Garlic Bread (2 Pcs)", category: "Garlic Bread", price: 89 },
  { _id: "47", code: "33", name: "Corn Cheese Garlic Bread (2 Pcs)", category: "Garlic Bread", price: 99 },
  { _id: "48", code: "34", name: "Plain Maggi", category: "Maggi", price: 40 },
  { _id: "49", code: "35", name: "Veg Masala Maggi", category: "Maggi", price: 50 },
  { _id: "50", code: "36", name: "Chilli Masala Maggi", category: "Maggi", price: 60 },
  { _id: "51", code: "37", name: "Veg Butter Masala Maggi", category: "Maggi", price: 60 },
  { _id: "52", code: "38", name: "Veg Butter Cheese Maggi", category: "Maggi", price: 70 },
  { _id: "53", code: "39", name: "Hot Coffee", category: "Coffee", price: 40 },
  { _id: "54", code: "40", name: "Black Coffee", category: "Coffee", price: 40 },
  { _id: "55", code: "41", name: "Hazelnut Hot Coffee", category: "Coffee", price: 50 },
  { _id: "56", code: "47A", name: "Veg Steam Momo (Half - 5 Pcs)", category: "Momo", price: 40 },
  { _id: "57", code: "47AF", name: "Veg Steam Momo (Full - 10 Pcs)", category: "Momo", price: 70 },
  { _id: "58", code: "48A", name: "Paneer Steam Momo (Half - 5 Pcs)", category: "Momo", price: 45 },
  { _id: "59", code: "48AF", name: "Paneer Steam Momo (Full - 10 Pcs)", category: "Momo", price: 80 },
  { _id: "60", code: "49A", name: "Veg Fry Momo (Half - 5 Pcs)", category: "Momo", price: 50 },
  { _id: "61", code: "49AF", name: "Veg Fry Momo (Full - 10 Pcs)", category: "Momo", price: 80 },
  { _id: "62", code: "50A", name: "Paneer Fry Momo (Half - 5 Pcs)", category: "Momo", price: 55 },
  { _id: "63", code: "50AF", name: "Paneer Fry Momo (Full - 10 Pcs)", category: "Momo", price: 90 },
  { _id: "64", code: "42", name: "Chocolate Shake", category: "Shakes", price: 120 },
  { _id: "65", code: "43", name: "Cold Coffee", category: "Shakes", price: 120 },
  { _id: "66", code: "44", name: "Butter Scotch Shake", category: "Shakes", price: 120 },
  { _id: "67", code: "45", name: "Oreo Shake", category: "Shakes", price: 140 },
  { _id: "68", code: "46", name: "Hazelnut Cold Coffee", category: "Shakes", price: 140 },
  { _id: "69", code: "47", name: "Kit-Kat Shake", category: "Shakes", price: 140 },
  { _id: "70", code: "48", name: "Vanilla Shake", category: "Shakes", price: 140 },
  { _id: "71", code: "49", name: "Adrak Elaichi Tea", category: "Tea", price: 20 },
  { _id: "72", code: "50", name: "Tulsi Tea", category: "Tea", price: 30 },
  { _id: "73", code: "51", name: "Green Tea", category: "Tea", price: 30 },
  { _id: "74", code: "52", name: "Lemon Tea", category: "Tea", price: 30 },
  { _id: "75", code: "53", name: "Black Tea", category: "Tea", price: 30 },
  { _id: "76", code: "55", name: "Bun Maska", category: "Tea", price: 30 },
  { _id: "77", code: "56", name: "Veg Noodles", category: "Chinese", price: 120 },
  { _id: "78", code: "57", name: "Hakka Noodles", category: "Chinese", price: 130 },
  { _id: "79", code: "58", name: "Chilli Garlic Veg Noodles", category: "Chinese", price: 140 },
  { _id: "80", code: "59", name: "Chilli Potato", category: "Chinese", price: 140 },
  { _id: "81", code: "60", name: "Honey Chilli Potato", category: "Chinese", price: 150 },
  { _id: "82", code: "61", name: "Veg Fried Rice", category: "Chinese", price: 150 },
  { _id: "83", code: "62", name: "Chilli Garlic Fried Rice", category: "Chinese", price: 155 },
  { _id: "84", code: "63", name: "Chilli Paneer (Dry)", category: "Chinese", price: 140 },
  { _id: "85", code: "64", name: "Chilli Paneer (Gravy)", category: "Chinese", price: 200 },
  { _id: "86", code: "65", name: "Veg Manchurian (Dry)", category: "Chinese", price: 190 },
  { _id: "87", code: "66", name: "Veg Manchurian (Gravy)", category: "Chinese", price: 200 },
  { _id: "88", code: "67", name: "Spring Roll", category: "Chinese", price: 40 },
  { _id: "89", code: "68", name: "Fresh Lime Soda", category: "Soda & Fresh", price: 60 },
  { _id: "90", code: "69", name: "Mint Mojito", category: "Soda & Fresh", price: 100 },
  { _id: "91", code: "70", name: "Lemon Ice Tea", category: "Soda & Fresh", price: 100 },
  { _id: "92", code: "71", name: "Blue Lime Soda", category: "Soda & Fresh", price: 100 },
  { _id: "93", code: "72", name: "Soda Shikanji", category: "Soda & Fresh", price: 60 }
];

function getInvoices() {
  if (!fs.existsSync(INVOICES_FILE)) fs.writeFileSync(INVOICES_FILE, JSON.stringify([], null, 2));
  return JSON.parse(fs.readFileSync(INVOICES_FILE, 'utf8'));
}

function saveInvoices(list) {
  fs.writeFileSync(INVOICES_FILE, JSON.stringify(list, null, 2));
}

app.get('/api/items', (req, res) => {
  const { search, category } = req.query;
  let items = [...ROOFTALE_MENU];
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    items = items.filter((i) => i.name.toLowerCase().includes(q));
  } else if (category && category !== 'All') {
    items = items.filter((i) => i.category.toLowerCase() === category.toLowerCase());
  }
  res.json(items);
});

app.get('/api/invoices', (req, res) => {
  res.json(getInvoices());
});

// Live status polling endpoint for automatic Green Tick
app.get('/api/invoices/:id/status', (req, res) => {
  const inv = getInvoices().find((i) => i._id === req.params.id);
  if (!inv) return res.status(404).json({ error: 'Not found' });
  res.json({ _id: inv._id, paymentStatus: inv.paymentStatus, paidAt: inv.paidAt || null });
});

app.post('/api/invoices', (req, res) => {
  const { customerName = 'Walk-in Guest', customerPhone = '', tableNo = '', items = [], discount = 0 } = req.body;
  if (!items.length) return res.status(400).json({ error: 'Cart is empty' });

  let subtotal = 0;
  const lineItems = items.map((entry) => {
    const qty = Number(entry.quantity) || 1;
    const price = Number(entry.price) || 0;
    const lineTotal = Number((price * qty).toFixed(2));
    subtotal += lineTotal;
    return { ...entry, quantity: qty, lineTotal };
  });

  const discountAmt = Math.max(0, Number(discount) || 0);
  const grandTotal = Math.max(0, Number((subtotal - discountAmt).toFixed(2)));
  const invoiceNumber = `RT-${Date.now().toString().slice(-6)}`;
  const upiId = 'ritikshahi844-5@okicici';
  const qrPayload = `upi://pay?pa=${upiId}&pn=${encodeURIComponent('RoofTale Cafe')}&am=${grandTotal.toFixed(2)}&cu=INR&tn=${encodeURIComponent('RoofTale Bill ' + invoiceNumber)}`;

  const invoice = {
    _id: Date.now().toString(),
    invoiceNumber,
    cafeName: 'RoofTale Cafe',
    customerName: customerName.trim() || 'Walk-in Guest',
    customerPhone: customerPhone.trim(),
    tableNo: tableNo.trim(),
    items: lineItems,
    subtotal,
    discount: discountAmt,
    grandTotal,
    paymentStatus: 'PENDING',
    upiId,
    qrPayload,
    createdAt: new Date().toISOString()
  };

  const list = getInvoices();
  list.unshift(invoice);
  saveInvoices(list);
  res.status(201).json(invoice);
});

// Webhook / Automatic Payment Confirmation Endpoint (by Invoice ID or matching UPI Amount)
app.post('/api/payment-webhook', (req, res) => {
  const { invoiceId, amount } = req.body;
  const list = getInvoices();
  let idx = -1;

  if (invoiceId) {
    idx = list.findIndex((inv) => inv._id === invoiceId || inv.invoiceNumber === invoiceId);
  } else if (amount) {
    idx = list.findIndex(
      (inv) => inv.paymentStatus === 'PENDING' && Number(inv.grandTotal) === Number(amount)
    );
  }

  if (idx !== -1) {
    list[idx].paymentStatus = 'PAID';
    list[idx].paidAt = new Date().toISOString();
    saveInvoices(list);
    return res.json({ success: true, invoice: list[idx] });
  }
  res.status(404).json({ error: 'Matching pending bill not found' });
});

// Edit existing bill
app.put('/api/invoices/:id', (req, res) => {
  const list = getInvoices();
  const idx = list.findIndex((inv) => inv._id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Bill not found' });

  const old = list[idx];
  const {
    customerName = old.customerName,
    customerPhone = old.customerPhone,
    tableNo = old.tableNo,
    discount = old.discount,
    paymentStatus = old.paymentStatus,
    items = old.items
  } = req.body;

  let subtotal = 0;
  const lineItems = items.map((entry) => {
    const qty = Number(entry.quantity) || 1;
    const price = Number(entry.price) || 0;
    const lineTotal = Number((price * qty).toFixed(2));
    subtotal += lineTotal;
    return { ...entry, quantity: qty, lineTotal };
  });

  const discountAmt = Math.max(0, Number(discount) || 0);
  const grandTotal = Math.max(0, Number((subtotal - discountAmt).toFixed(2)));
  const upiId = old.upiId || 'ritikshahi844-5@okicici';
  const qrPayload = `upi://pay?pa=${upiId}&pn=${encodeURIComponent('RoofTale Cafe')}&am=${grandTotal.toFixed(2)}&cu=INR&tn=${encodeURIComponent('RoofTale Bill ' + old.invoiceNumber)}`;

  list[idx] = {
    ...old,
    customerName: customerName.trim() || 'Walk-in Guest',
    customerPhone: customerPhone.trim(),
    tableNo: tableNo.trim(),
    items: lineItems,
    subtotal,
    discount: discountAmt,
    grandTotal,
    paymentStatus,
    qrPayload,
    updatedAt: new Date().toISOString()
  };

  saveInvoices(list);
  res.json(list[idx]);
});

// Delete bill
app.delete('/api/invoices/:id', (req, res) => {
  const list = getInvoices();
  const filtered = list.filter((inv) => inv._id !== req.params.id);
  saveInvoices(filtered);
  res.json({ message: 'Bill deleted successfully' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`RoofTale Cafe Backend running on http://0.0.0.0:${PORT}`);
});