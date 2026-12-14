import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../api/client';
import InvoiceQRModal from '../components/InvoiceQRModal';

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

const CATEGORIES = ['All', 'Pizza', 'Burger', 'Sandwiches', 'Quick Bites', 'Pasta', 'Garlic Bread', 'Maggi', 'Coffee', 'Momo', 'Shakes', 'Tea', 'Chinese', 'Soda & Fresh'];

export default function BillingScreen() {
  const [menu, setMenu] = useState(ROOFTALE_MENU);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cart, setCart] = useState({});
  const [cartModalVisible, setCartModalVisible] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [tableNo, setTableNo] = useState('');
  const [discount, setDiscount] = useState('');
  const [generatedInvoice, setGeneratedInvoice] = useState(null);
  const [qrVisible, setQrVisible] = useState(false);

  useEffect(() => {
    api.get('/items').then((res) => {
      if (Array.isArray(res.data) && res.data.length > 0) setMenu(res.data);
    }).catch(() => {});
  }, []);

  // Strict exact item name search across entire menu
  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (q.length > 0) {
      return menu.filter((item) => item.name.toLowerCase().includes(q));
    }
    if (selectedCategory === 'All') return menu;
    return menu.filter((item) => item.category.toLowerCase() === selectedCategory.toLowerCase());
  }, [menu, search, selectedCategory]);

  const addToCart = (item) => {
    setCart((prev) => ({
      ...prev,
      [item._id]: { ...item, quantity: (prev[item._id]?.quantity || 0) + 1 }
    }));
  };

  const updateQty = (id, delta) => {
    setCart((prev) => {
      const existing = prev[id];
      if (!existing) return prev;
      const next = existing.quantity + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: { ...existing, quantity: next } };
    });
  };

  const cartItems = Object.values(cart);
  const totalCount = cartItems.reduce((s, i) => s + i.quantity, 0);
  const subtotal = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const discountVal = Math.max(0, Number(discount) || 0);
  const grandTotal = Math.max(0, subtotal - discountVal);

  const handleGenerateQR = async () => {
    if (!cartItems.length) return;
    const payload = {
      customerName: customerName.trim() || 'Walk-in Guest',
      customerPhone: customerPhone.trim(),
      tableNo: tableNo.trim(),
      discount: discountVal,
      items: cartItems
    };

    try {
      const res = await api.post('/invoices', payload);
      setGeneratedInvoice(res.data);
    } catch (e) {
      const invoiceNumber = `RT-${Date.now().toString().slice(-6)}`;
      const upiId = 'ritikshahi844-5@okicici';
      const qrPayload = `upi://pay?pa=${upiId}&pn=${encodeURIComponent('RoofTale Cafe')}&am=${grandTotal.toFixed(2)}&cu=INR&tn=${encodeURIComponent('RoofTale Bill ' + invoiceNumber)}`;
      setGeneratedInvoice({
        _id: Date.now().toString(),
        invoiceNumber,
        cafeName: 'RoofTale Cafe',
        customerName: payload.customerName,
        customerPhone: payload.customerPhone,
        tableNo: payload.tableNo,
        items: cartItems.map((i) => ({ ...i, lineTotal: i.price * i.quantity })),
        subtotal,
        discount: discountVal,
        grandTotal,
        paymentStatus: 'PENDING',
        upiId,
        qrPayload,
        createdAt: new Date().toISOString()
      });
    }

    setCartModalVisible(false);
    setQrVisible(true);
    setCart({});
    setCustomerName('');
    setCustomerPhone('');
    setTableNo('');
    setDiscount('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.banner}>
        <View>
          <Text style={styles.bannerTitle}>RoofTale Cafe</Text>
          <Text style={styles.bannerSub}>Good Food • Good Vibes • Good Times</Text>
        </View>
        {totalCount > 0 && (
          <TouchableOpacity style={styles.topBadge} onPress={() => setCartModalVisible(true)}>
            <Ionicons name="cart" size={16} color="#fff" />
            <Text style={styles.topBadgeTxt}>{totalCount} • ₹{grandTotal}</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color="#78350f" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search exact item (e.g. Coffee, Pizza, Momo)..."
          value={search}
          onChangeText={setSearch}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={20} color="#78716c" />
          </TouchableOpacity>
        ) : null}
      </View>

      {search.trim().length === 0 && (
        <View style={{ height: 42 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.chip, selectedCategory === cat && styles.chipActive]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={[styles.chipTxt, selectedCategory === cat && styles.chipTxtActive]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListEmptyComponent={
          <Text style={styles.emptyTxt}>"{search}" naam ka koi item menu mein nahi mila.</Text>
        }
        renderItem={({ item }) => {
          const qty = cart[item._id]?.quantity || 0;
          return (
            <View style={styles.card}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={styles.catTag}>#{item.code} • {item.category}</Text>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.price}>₹{item.price}</Text>
              </View>
              {qty === 0 ? (
                <TouchableOpacity style={styles.addBtn} onPress={() => addToCart(item)}>
                  <Ionicons name="add" size={18} color="#fff" />
                  <Text style={styles.addTxt}>ADD</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.qtyBox}>
                  <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQty(item._id, -1)}>
                    <Ionicons name="remove" size={16} color="#78350f" />
                  </TouchableOpacity>
                  <Text style={styles.qtyVal}>{qty}</Text>
                  <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQty(item._id, 1)}>
                    <Ionicons name="add" size={16} color="#78350f" />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        }}
      />

      {totalCount > 0 && (
        <View style={styles.bottomBar}>
          <TouchableOpacity style={{ flex: 1 }} onPress={() => setCartModalVisible(true)}>
            <Text style={styles.barSub}>{totalCount} Items in Cart</Text>
            <Text style={styles.barTotal}>₹{grandTotal.toFixed(2)}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.qrBtn} onPress={() => setCartModalVisible(true)}>
            <Ionicons name="qr-code-outline" size={20} color="#fff" />
            <Text style={styles.qrBtnTxt}>Cart & Generate QR</Text>
          </TouchableOpacity>
        </View>
      )}

      <Modal visible={cartModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>RoofTale Order ({totalCount})</Text>
              <TouchableOpacity onPress={() => setCartModalVisible(false)}>
                <Ionicons name="close" size={24} color="#1c1917" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 250 }}>
              {cartItems.map((i) => (
                <View key={i._id} style={styles.cartRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cartName}>{i.name}</Text>
                    <Text style={styles.cartSub}>₹{i.price} × {i.quantity} = ₹{i.price * i.quantity}</Text>
                  </View>
                  <View style={styles.qtyBox}>
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQty(i._id, -1)}>
                      <Ionicons name="remove" size={16} color="#78350f" />
                    </TouchableOpacity>
                    <Text style={styles.qtyVal}>{i.quantity}</Text>
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQty(i._id, 1)}>
                      <Ionicons name="add" size={16} color="#78350f" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>

            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
              <TextInput
                style={styles.input}
                placeholder="Guest Name"
                value={customerName}
                onChangeText={setCustomerName}
              />
              <TextInput
                style={styles.input}
                placeholder="WhatsApp Phone No."
                keyboardType="phone-pad"
                maxLength={13}
                value={customerPhone}
                onChangeText={setCustomerPhone}
              />
            </View>

            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <TextInput
                style={styles.input}
                placeholder="Table No. (Optional)"
                value={tableNo}
                onChangeText={setTableNo}
              />
              <TextInput
                style={styles.input}
                placeholder="Discount ₹ (Optional)"
                keyboardType="numeric"
                value={discount}
                onChangeText={setDiscount}
              />
            </View>

            <View style={styles.totalRow}>
              <Text style={styles.totalLbl}>Payable Amount</Text>
              <Text style={styles.totalAmt}>₹{grandTotal.toFixed(2)}</Text>
            </View>

            <TouchableOpacity style={styles.payBtn} onPress={handleGenerateQR}>
              <Ionicons name="qr-code" size={20} color="#fff" />
              <Text style={styles.payBtnTxt}>Generate ₹{grandTotal.toFixed(2)} QR</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <InvoiceQRModal visible={qrVisible} invoice={generatedInvoice} onClose={() => setQrVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafaf9', padding: 12 },
  banner: { backgroundColor: '#451a03', borderRadius: 14, padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  bannerTitle: { fontSize: 20, fontWeight: '900', color: '#fef3c7' },
  bannerSub: { fontSize: 11, color: '#fde68a', marginTop: 2 },
  topBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#d97706', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, gap: 5 },
  topBadgeTxt: { color: '#fff', fontWeight: '800', fontSize: 12 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 12, height: 46, borderWidth: 1.5, borderColor: '#f59e0b', marginBottom: 10 },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 15 },
  catRow: { gap: 8, paddingBottom: 6 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: '#f5f5f4', borderWidth: 1, borderColor: '#e7e5e4', justifyContent: 'center' },
  chipActive: { backgroundColor: '#78350f', borderColor: '#78350f' },
  chipTxt: { fontSize: 13, fontWeight: '700', color: '#44403c' },
  chipTxtActive: { color: '#fef3c7' },
  emptyTxt: { textAlign: 'center', marginTop: 36, color: '#78716c', fontSize: 14 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 13, borderRadius: 14, marginBottom: 9, borderWidth: 1, borderColor: '#e7e5e4' },
  catTag: { fontSize: 11, fontWeight: '700', color: '#92400e', marginBottom: 2 },
  itemName: { fontSize: 15, fontWeight: '700', color: '#1c1917' },
  price: { fontSize: 16, fontWeight: '900', color: '#15803d', marginTop: 4 },
  addBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#d97706', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 10, gap: 3 },
  addTxt: { color: '#fff', fontWeight: '800', fontSize: 13 },
  qtyBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fef3c7', borderRadius: 10, borderWidth: 1, borderColor: '#f59e0b' },
  qtyBtn: { padding: 8 },
  qtyVal: { paddingHorizontal: 10, fontWeight: '900', fontSize: 15, color: '#78350f' },
  bottomBar: { position: 'absolute', bottom: 10, left: 12, right: 12, backgroundColor: '#1c1917', borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center' },
  barSub: { fontSize: 12, color: '#d6d3d1' },
  barTotal: { fontSize: 20, fontWeight: '900', color: '#fbbf24' },
  qrBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#16a34a', paddingHorizontal: 15, paddingVertical: 11, borderRadius: 12, gap: 6 },
  qrBtnTxt: { color: '#fff', fontWeight: '800', fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#e7e5e4' },
  modalTitle: { fontSize: 18, fontWeight: '900' },
  cartRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f5f5f4' },
  cartName: { fontSize: 15, fontWeight: '700' },
  cartSub: { fontSize: 13, color: '#57534e' },
  input: { flex: 1, borderWidth: 1, borderColor: '#d6d3d1', borderRadius: 10, paddingHorizontal: 12, height: 42 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 14 },
  totalLbl: { fontSize: 16, fontWeight: '700' },
  totalAmt: { fontSize: 24, fontWeight: '900', color: '#15803d' },
  payBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: '#15803d', paddingVertical: 15, borderRadius: 14, gap: 8 },
  payBtnTxt: { color: '#fff', fontWeight: '800', fontSize: 16 }
});