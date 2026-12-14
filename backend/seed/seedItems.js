const mongoose = require('mongoose');
require('dotenv').config();
const Item = require('../models/Item');

const sampleItems = [
  { name: 'Basmati Rice (1kg)', sku: 'GRO-101', category: 'Groceries', price: 120, taxRate: 5, stock: 80, unit: 'pkt' },
  { name: 'Sunflower Cooking Oil (1L)', sku: 'GRO-102', category: 'Groceries', price: 145, taxRate: 5, stock: 60, unit: 'btl' },
  { name: 'Whole Wheat Atta (5kg)', sku: 'GRO-103', category: 'Groceries', price: 240, taxRate: 5, stock: 45, unit: 'bag' },
  { name: 'Masala Tea Powder (250g)', sku: 'BEV-201', category: 'Beverages', price: 110, taxRate: 5, stock: 70, unit: 'pkt' },
  { name: 'Cold Coffee Can (250ml)', sku: 'BEV-202', category: 'Beverages', price: 60, taxRate: 12, stock: 120, unit: 'can' },
  { name: 'Mineral Water Bottle (1L)', sku: 'BEV-203', category: 'Beverages', price: 20, taxRate: 18, stock: 200, unit: 'btl' },
  { name: 'USB-C Fast Charging Cable', sku: 'ELC-301', category: 'Electronics', price: 299, taxRate: 18, stock: 35, unit: 'pcs' },
  { name: 'Wireless Optical Mouse', sku: 'ELC-302', category: 'Electronics', price: 549, taxRate: 18, stock: 25, unit: 'pcs' },
  { name: 'LED Bulb 9W Cool White', sku: 'ELC-303', category: 'Electronics', price: 95, taxRate: 12, stock: 90, unit: 'pcs' },
  { name: 'Herbal Face Wash (100ml)', sku: 'PER-401', category: 'Personal Care', price: 160, taxRate: 18, stock: 50, unit: 'tube' },
  { name: 'Aloe Vera Bath Soap', sku: 'PER-402', category: 'Personal Care', price: 45, taxRate: 18, stock: 150, unit: 'bar' },
  { name: 'A4 Spiral Notebook (200 pgs)', sku: 'STN-501', category: 'Stationery', price: 85, taxRate: 12, stock: 110, unit: 'pcs' }
];

async function seed() {
  try {
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart_billing_db';
    await mongoose.connect(MONGO_URI);
    await Item.deleteMany({});
    await Item.insertMany(sampleItems);
    console.log('Seeded 12 catalog items successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
