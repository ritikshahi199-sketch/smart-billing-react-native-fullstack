import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import api from '../api/client';
import InvoiceQRModal from '../components/InvoiceQRModal';

const PERIODS = [
  { key: 'TODAY', label: 'Today (Aaj)' },
  { key: 'WEEK', label: 'This Week' },
  { key: 'MONTH', label: 'This Month' },
  { key: 'ALL', label: 'All Bills' }
];

export default function InvoicesHistoryScreen() {
  const [invoices, setInvoices] = useState([]);
  const [period, setPeriod] = useState('TODAY');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [qrModalVisible, setQrModalVisible] = useState(false);

  // Edit Bill States
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingBill, setEditingBill] = useState(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editTable, setEditTable] = useState('');
  const [editDiscount, setEditDiscount] = useState('');
  const [editStatus, setEditStatus] = useState('PENDING');
  const [editItems, setEditItems] = useState([]);

  const loadBills = async () => {
    try {
      const res = await api.get('/invoices');
      if (Array.isArray(res.data)) {
        setInvoices(res.data);
      }
    } catch (e) {
      // Backend offline fallback
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadBills();
    }, [])
  );

  // Filter by Day / Week / Month / All + Search
  const filteredBills = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const sevenDaysAgo = new Date(startOfToday);
    sevenDaysAgo.setDate(startOfToday.getDate() - 6);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    return invoices.filter((inv) => {
      const created = new Date(inv.createdAt);

      if (period === 'TODAY' && created < startOfToday) return false;
      if (period === 'WEEK' && created < sevenDaysAgo) return false;
      if (period === 'MONTH' && created < startOfMonth) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchName = (inv.customerName || '').toLowerCase().includes(q);
        const matchPhone = (inv.customerPhone || '').toLowerCase().includes(q);
        const matchNo = (inv.invoiceNumber || '').toLowerCase().includes(q);
        return matchName || matchPhone || matchNo;
      }
      return true;
    });
  }, [invoices, period, searchQuery]);

  const totalCustomers = filteredBills.length;
  const totalRevenue = filteredBills.reduce((sum, b) => sum + Number(b.grandTotal || 0), 0);
  const paidCount = filteredBills.filter((b) => b.paymentStatus === 'PAID').length;

  // Delete Handler
  const handleDeleteBill = (bill) => {
    Alert.alert(
      'Delete Bill',
      `Kya aap ${bill.invoiceNumber} (${bill.customerName} - ₹${bill.grandTotal}) ko delete karna chahte hain?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setInvoices((prev) => prev.filter((item) => item._id !== bill._id));
            try {
              await api.delete(`/invoices/${bill._id}`);
            } catch (e) {}
          }
        }
      ]
    );
  };

  // Open Edit Modal
  const openEditModal = (bill) => {
    setEditingBill(bill);
    setEditName(bill.customerName || '');
    setEditPhone(bill.customerPhone || '');
    setEditTable(bill.tableNo || '');
    setEditDiscount(String(bill.discount || '0'));
    setEditStatus(bill.paymentStatus || 'PENDING');
    setEditItems(bill.items.map((i) => ({ ...i })));
    setEditModalVisible(true);
  };

  const changeEditItemQty = (index, delta) => {
    setEditItems((prev) => {
      const updated = [...prev];
      const nextQty = updated[index].quantity + delta;
      if (nextQty <= 0) {
        if (updated.length === 1) {
          Alert.alert('Warning', 'Bill mein kam se kam 1 item hona zaroori hai.');
          return prev;
        }
        updated.splice(index, 1);
      } else {
        updated[index] = {
          ...updated[index],
          quantity: nextQty,
          lineTotal: updated[index].price * nextQty
        };
      }
      return updated;
    });
  };

  const handleSaveEdit = async () => {
    if (!editingBill) return;
    const subtotal = editItems.reduce((s, i) => s + i.price * i.quantity, 0);
    const disc = Math.max(0, Number(editDiscount) || 0);
    const grandTotal = Math.max(0, subtotal - disc);
    const upiId = editingBill.upiId || 'ritikshahi844-5@okicici';
    const qrPayload = `upi://pay?pa=${upiId}&pn=${encodeURIComponent('RoofTale Cafe')}&am=${grandTotal.toFixed(2)}&cu=INR&tn=${encodeURIComponent('RoofTale Bill ' + editingBill.invoiceNumber)}`;

    const updatedPayload = {
      customerName: editName.trim() || 'Walk-in Guest',
      customerPhone: editPhone.trim(),
      tableNo: editTable.trim(),
      discount: disc,
      paymentStatus: editStatus,
      items: editItems,
      subtotal,
      grandTotal,
      qrPayload
    };

    try {
      const res = await api.put(`/invoices/${editingBill._id}`, updatedPayload);
      setInvoices((prev) => prev.map((b) => (b._id === editingBill._id ? res.data : b)));
    } catch (e) {
      setInvoices((prev) =>
        prev.map((b) => (b._id === editingBill._id ? { ...b, ...updatedPayload } : b))
      );
    }

    setEditModalVisible(false);
    setEditingBill(null);
  };

  return (
    <View style={styles.container}>
      {/* Day / Week / Month / All Filter Tabs */}
      <View style={styles.periodRow}>
        {PERIODS.map((p) => {
          const active = period === p.key;
          return (
            <TouchableOpacity
              key={p.key}
              style={[styles.periodBtn, active && styles.periodBtnActive]}
              onPress={() => setPeriod(p.key)}
            >
              <Text style={[styles.periodTxt, active && styles.periodTxtActive]}>{p.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Summary Analytics Card */}
      <View style={styles.statsCard}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>KITNE LOG (ORDERS)</Text>
          <Text style={styles.statVal}>{totalCustomers}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>TOTAL SALE</Text>
          <Text style={[styles.statVal, { color: '#fbbf24' }]}>₹{totalRevenue.toFixed(0)}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>PAID BILLS</Text>
          <Text style={[styles.statVal, { color: '#4ade80' }]}>
            {paidCount}/{totalCustomers}
          </Text>
        </View>
      </View>

      {/* Search Guest / Bill No */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color="#78716c" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search guest name, phone, or bill no..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery ? (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color="#78716c" />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Bills List */}
      <FlatList
        data={filteredBills}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ paddingBottom: 30 }}
        ListEmptyComponent={
          <Text style={styles.empty}>Is period mein koi bill record nahi mila.</Text>
        }
        renderItem={({ item }) => {
          const isPaid = item.paymentStatus === 'PAID';
          return (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={styles.invNo}>{item.invoiceNumber}</Text>
                    <View style={[styles.statusBadge, isPaid ? styles.paidBadge : styles.pendingBadge]}>
                      <Text style={[styles.statusTxt, isPaid ? styles.paidTxt : styles.pendingTxt]}>
                        {isPaid ? '✓ PAYMENT DONE' : 'PENDING'}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.guest}>
                    {item.customerName}
                    {item.customerPhone ? ` • 📞 ${item.customerPhone}` : ''}
                    {item.tableNo ? ` • Table ${item.tableNo}` : ''}
                  </Text>
                  <Text style={styles.itemsPreview} numberOfLines={1}>
                    {item.items.map((i) => `${i.name} x${i.quantity}`).join(', ')}
                  </Text>
                  <Text style={styles.date}>{new Date(item.createdAt).toLocaleString()}</Text>
                </View>

                <Text style={styles.amount}>₹{Number(item.grandTotal).toFixed(2)}</Text>
              </View>

              {/* Action Buttons: QR / Edit / Delete */}
              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.qrBtn}
                  onPress={() => {
                    setSelectedInvoice(item);
                    setQrModalVisible(true);
                  }}
                >
                  <Ionicons name="qr-code-outline" size={16} color="#78350f" />
                  <Text style={styles.qrBtnTxt}>QR / WhatsApp</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.editBtn} onPress={() => openEditModal(item)}>
                  <Ionicons name="create-outline" size={16} color="#1d4ed8" />
                  <Text style={styles.editBtnTxt}>Edit</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.delBtn} onPress={() => handleDeleteBill(item)}>
                  <Ionicons name="trash-outline" size={16} color="#dc2626" />
                  <Text style={styles.delBtnTxt}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />

      {/* QR & WhatsApp Modal */}
      <InvoiceQRModal
        visible={qrModalVisible}
        invoice={selectedInvoice}
        onClose={() => {
          setQrModalVisible(false);
          loadBills();
        }}
      />

      {/* Edit Bill Modal */}
      <Modal visible={editModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Bill ({editingBill?.invoiceNumber})</Text>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <Ionicons name="close" size={24} color="#1c1917" />
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
              <TextInput
                style={styles.input}
                placeholder="Guest Name"
                value={editName}
                onChangeText={setEditName}
              />
              <TextInput
                style={styles.input}
                placeholder="WhatsApp Phone"
                keyboardType="phone-pad"
                value={editPhone}
                onChangeText={setEditPhone}
              />
            </View>

            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <TextInput
                style={styles.input}
                placeholder="Table No"
                value={editTable}
                onChangeText={setEditTable}
              />
              <TextInput
                style={styles.input}
                placeholder="Discount ₹"
                keyboardType="numeric"
                value={editDiscount}
                onChangeText={setEditDiscount}
              />
            </View>

            {/* Payment Status Toggle */}
            <View style={styles.statusToggleRow}>
              <TouchableOpacity
                style={[styles.toggleBtn, editStatus === 'PAID' && styles.togglePaidActive]}
                onPress={() => setEditStatus('PAID')}
              >
                <Text style={[styles.toggleTxt, editStatus === 'PAID' && { color: '#fff' }]}>
                  ✓ Payment Done
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleBtn, editStatus === 'PENDING' && styles.togglePendingActive]}
                onPress={() => setEditStatus('PENDING')}
              >
                <Text style={[styles.toggleTxt, editStatus === 'PENDING' && { color: '#fff' }]}>
                  ⏳ Pending
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 200, marginTop: 8 }}>
              {editItems.map((it, index) => (
                <View key={index} style={styles.editItemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.editItemName}>{it.name}</Text>
                    <Text style={styles.editItemSub}>
                      ₹{it.price} × {it.quantity} = ₹{it.price * it.quantity}
                    </Text>
                  </View>
                  <View style={styles.qtyBox}>
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => changeEditItemQty(index, -1)}>
                      <Ionicons name="remove" size={16} color="#78350f" />
                    </TouchableOpacity>
                    <Text style={styles.qtyVal}>{it.quantity}</Text>
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => changeEditItemQty(index, 1)}>
                      <Ionicons name="add" size={16} color="#78350f" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>

            <TouchableOpacity style={styles.saveEditBtn} onPress={handleSaveEdit}>
              <Ionicons name="checkmark-done" size={20} color="#fff" />
              <Text style={styles.saveEditTxt}>Save Updated Bill</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafaf9', padding: 12 },
  periodRow: { flexDirection: 'row', gap: 6, marginBottom: 10 },
  periodBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#e7e5e4',
    alignItems: 'center'
  },
  periodBtnActive: { backgroundColor: '#78350f' },
  periodTxt: { fontSize: 12, fontWeight: '800', color: '#44403c' },
  periodTxtActive: { color: '#fef3c7' },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#1c1917',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    alignItems: 'center'
  },
  statBox: { flex: 1, alignItems: 'center' },
  statLabel: { fontSize: 10, fontWeight: '800', color: '#a8a29e', letterSpacing: 0.5 },
  statVal: { fontSize: 20, fontWeight: '900', color: '#ffffff', marginTop: 3 },
  statDivider: { width: 1, height: 30, backgroundColor: '#44403c' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 40,
    borderWidth: 1,
    borderColor: '#d6d3d1',
    marginBottom: 10
  },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 14 },
  empty: { textAlign: 'center', marginTop: 40, color: '#78716c', fontSize: 14 },
  card: {
    backgroundColor: '#ffffff',
    padding: 13,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e7e5e4'
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  invNo: { fontSize: 15, fontWeight: '900', color: '#1c1917' },
  statusBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  paidBadge: { backgroundColor: '#dcfce7' },
  pendingBadge: { backgroundColor: '#fef3c7' },
  statusTxt: { fontSize: 10, fontWeight: '800' },
  paidTxt: { color: '#15803d' },
  pendingTxt: { color: '#b45309' },
  guest: { fontSize: 13, fontWeight: '700', color: '#44403c', marginTop: 3 },
  itemsPreview: { fontSize: 12, color: '#78716c', marginTop: 2 },
  date: { fontSize: 11, color: '#a8a29e', marginTop: 3 },
  amount: { fontSize: 18, fontWeight: '900', color: '#15803d' },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f5f5f4'
  },
  qrBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fef3c7',
    paddingVertical: 7,
    borderRadius: 8,
    gap: 4
  },
  qrBtnTxt: { fontSize: 12, fontWeight: '800', color: '#78350f' },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    gap: 4
  },
  editBtnTxt: { fontSize: 12, fontWeight: '800', color: '#1d4ed8' },
  delBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    gap: 4
  },
  delBtnTxt: { fontSize: 12, fontWeight: '800', color: '#dc2626' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18 },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e7e5e4'
  },
  modalTitle: { fontSize: 18, fontWeight: '900', color: '#1c1917' },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d6d3d1',
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 40,
    fontSize: 14
  },
  statusToggleRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  toggleBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: '#f5f5f4',
    alignItems: 'center'
  },
  togglePaidActive: { backgroundColor: '#16a34a' },
  togglePendingActive: { backgroundColor: '#d97706' },
  toggleTxt: { fontSize: 13, fontWeight: '800', color: '#44403c' },
  editItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f4'
  },
  editItemName: { fontSize: 14, fontWeight: '700', color: '#1c1917' },
  editItemSub: { fontSize: 12, color: '#57534e' },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#f59e0b'
  },
  qtyBtn: { padding: 6 },
  qtyVal: { paddingHorizontal: 8, fontWeight: '900', fontSize: 14, color: '#78350f' },
  saveEditBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#15803d',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 6,
    marginTop: 12
  },
  saveEditTxt: { color: '#fff', fontWeight: '800', fontSize: 15 }
});