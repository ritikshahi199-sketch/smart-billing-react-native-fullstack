# Smart Billing & QR Generator App (React Native + Node.js/MongoDB)

A complete full-stack POS billing mobile application built with **React Native (Expo)** and **Node.js / Express / MongoDB**.

## Features
1. **Complete Item Catalog**: Search by item name or SKU, filter by category, add/delete items, track stock automatically, and seed 12 ready-to-use products.
2. **POS Cart & GST Billing**: Add quantities, apply discounts, and automatically calculate subtotal, item-level GST tax, and grand total.
3. **Instant Payment & Receipt QR Generation**: Generates a scannable UPI payment & invoice verification QR code (`upi://pay?...`) on checkout and lets you export/share PDF receipts.
4. **Invoice History**: View past bills anytime and reopen their QR codes.

---

## 1. Backend Setup (`backend/`)
1. Make sure MongoDB is running locally (or update `MONGO_URI` in `backend/.env` with your MongoDB Atlas URI).
2. Configure your UPI ID and store name in `backend/.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/smart_billing_db
   UPI_ID=yourmerchant@upi
   MERCHANT_NAME=My Store
   ```
3. Install dependencies, seed sample items, and start the server:
   ```bash
   cd backend
   npm install
   npm run seed
   npm start
   ```

---

## 2. React Native App Setup (`mobile/`)
1. Open `mobile/src/api/client.js` and update `DEFAULT_HOST` with your PC's local IP address (e.g. `http://192.168.1.5:5000/api`) if testing on a physical phone via Expo Go.
2. Install dependencies and start Expo:
   ```bash
   cd mobile
   npm install
   npx expo start
   ```
3. Scan the terminal QR code with the **Expo Go** app on Android/iOS, or press `a` for Android Emulator.
