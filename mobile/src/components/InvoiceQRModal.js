import React, { useState, useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Linking,
  Animated,
  ActivityIndicator
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';
import api from '../api/client';

export default function InvoiceQRModal({ visible, invoice, onClose }) {
  const [isPaid, setIsPaid] = useState(false);
  const scaleAnim = useRef(new Animated.Value(0)).current;

  const triggerTickAnimation = () => {
    scaleAnim.setValue(0.2);
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 4,
      tension: 80,
      useNativeDriver: true
    }).start();
  };

  useEffect(() => {
    const initialPaid = invoice?.paymentStatus === 'PAID';
    setIsPaid(initialPaid);
    if (initialPaid && visible) {
      triggerTickAnimation();
    }
  }, [invoice, visible]);

  // Automatic background polling every 2.5s until payment is confirmed
  useEffect(() => {
    if (!visible || !invoice || isPaid) return;

    const interval = setInterval(async () => {
      try {
        const res = await api.get(`/invoices/${invoice._id}/status`);
        if (res.data?.paymentStatus === 'PAID') {
          setIsPaid(true);
          triggerTickAnimation();
          clearInterval(interval);
        }
      } catch (e) {
        // Keep polling silently
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [visible, invoice, isPaid]);

  if (!invoice) return null;

  const handleSendWhatsApp = async () => {
    const itemsText = invoice.items
      .map((i, idx) => `${idx + 1}. ${i.name} x${i.quantity} = ₹${i.lineTotal.toFixed(2)}`)
      .join('\n');

    const statusLine = isPaid ? '✅ *Status: PAYMENT DONE*' : '⏳ *Status: Payment Pending*';
    const message =
      `*RoofTale Cafe - Digital Bill*\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `*Bill No:* ${invoice.invoiceNumber}\n` +
      `*Guest:* ${invoice.customerName}${invoice.tableNo ? ` (Table ${invoice.tableNo})` : ''}\n` +
      `*Date:* ${new Date(invoice.createdAt).toLocaleString()}\n\n` +
      `*Order Items:*\n${itemsText}\n\n` +
      (invoice.discount > 0 ? `*Discount:* -₹${invoice.discount.toFixed(2)}\n` : '') +
      `*Grand Total: ₹${invoice.grandTotal.toFixed(2)}*\n` +
      `${statusLine}\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `Thank you for visiting RoofTale Cafe! ☕🍕`;

    const rawPhone = (invoice.customerPhone || '').replace(/\D/g, '');
    const formattedPhone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;

    const waUrl = formattedPhone
      ? `whatsapp://send?phone=${formattedPhone}&text=${encodeURIComponent(message)}`
      : `whatsapp://send?text=${encodeURIComponent(message)}`;

    try {
      const supported = await Linking.canOpenURL(waUrl);
      if (supported) {
        await Linking.openURL(waUrl);
      } else {
        const webUrl = formattedPhone
          ? `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`
          : `https://wa.me/?text=${encodeURIComponent(message)}`;
        await Linking.openURL(webUrl);
      }
    } catch (err) {
      Alert.alert('WhatsApp Error', 'WhatsApp open nahi ho paya.');
    }
  };

  const handlePrintPdf = async () => {
    try {
      const rows = invoice.items
        .map(
          (i) =>
            `<tr><td>${i.name} × ${i.quantity}</td><td style="text-align:right;">₹${i.price}</td><td style="text-align:right;">₹${i.lineTotal}</td></tr>`
        )
        .join('');
      const html = `<html><body style="font-family:Arial;padding:24px;"><h1>RoofTale Cafe</h1><p>Bill: <b>${invoice.invoiceNumber}</b> | Guest: <b>${invoice.customerName}</b> ${invoice.customerPhone ? `(${invoice.customerPhone})` : ''}</p><table style="width:100%;border-collapse:collapse;">${rows}</table><hr/><h2 style="text-align:right;">Total: ₹${invoice.grandTotal.toFixed(2)} (${isPaid ? 'PAYMENT DONE' : 'PENDING'})</h2></body></html>`;
      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri);
    } catch (e) {
      Alert.alert('Error', 'PDF generate nahi ho paya');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={[styles.header, isPaid && { backgroundColor: '#dcfce7' }]}>
            <View>
              <Text style={[styles.badge, isPaid && { color: '#15803d' }]}>
                {isPaid ? 'ROOFTALE CAFE • ORDER CONFIRMED' : 'ROOFTALE CAFE • SCAN TO PAY'}
              </Text>
              <Text style={styles.invNo}>{invoice.invoiceNumber}</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#1c1917" />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.body}>
            <Text style={styles.merchant}>Ritik Shahi (RoofTale Cafe)</Text>

            {!isPaid ? (
              <>
                <View style={styles.qrBox}>
                  <QRCode value={invoice.qrPayload} size={195} backgroundColor="#ffffff" color="#111827" />
                </View>
                <Text style={styles.upiText}>UPI ID: {invoice.upiId || 'ritikshahi844-5@okicici'}</Text>
                <Text style={styles.amount}>₹{invoice.grandTotal.toFixed(2)}</Text>

                <View style={styles.waitingPill}>
                  <ActivityIndicator size="small" color="#b45309" />
                  <Text style={styles.waitingTxt}>Waiting for UPI payment...</Text>
                </View>
              </>
            ) : (
              <View style={styles.paidBox}>
                <Animated.View style={[styles.tickCircle, { transform: [{ scale: scaleAnim }] }]}>
                  <Ionicons name="checkmark" size={68} color="#ffffff" />
                </Animated.View>
                <Text style={styles.paymentDoneTitle}>Payment Done</Text>
                <Text style={styles.paidAmount}>₹{invoice.grandTotal.toFixed(2)} Paid Successfully</Text>
                <Text style={styles.paidSub}>UPI: {invoice.upiId || 'ritikshahi844-5@okicici'}</Text>
              </View>
            )}

            <View style={styles.summary}>
              <Text style={styles.guestLine}>
                Guest: {invoice.customerName}
                {invoice.customerPhone ? ` • 📞 ${invoice.customerPhone}` : ''}
                {invoice.tableNo ? ` • Table ${invoice.tableNo}` : ''}
              </Text>
              <View style={styles.divider} />
              {invoice.items.map((item, idx) => (
                <View key={idx} style={styles.row}>
                  <Text style={styles.itemTxt}>
                    {item.name} × {item.quantity}
                  </Text>
                  <Text style={styles.itemPrice}>₹{item.lineTotal.toFixed(2)}</Text>
                </View>
              ))}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.waBtn} onPress={handleSendWhatsApp}>
              <Ionicons name="logo-whatsapp" size={20} color="#fff" />
              <Text style={styles.waTxt}>WhatsApp Bill</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.pdfBtn} onPress={handlePrintPdf}>
              <Ionicons name="print-outline" size={20} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.doneBtn} onPress={onClose}>
              <Text style={styles.doneTxt}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.68)', justifyContent: 'center', padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 22, maxHeight: '92%', overflow: 'hidden' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: '#fef3c7' },
  badge: { fontSize: 11, fontWeight: '800', color: '#92400e' },
  invNo: { fontSize: 20, fontWeight: '900', color: '#1c1917' },
  body: { alignItems: 'center', padding: 18 },
  merchant: { fontSize: 15, fontWeight: '800', color: '#44403c', marginBottom: 10 },
  qrBox: { padding: 14, backgroundColor: '#fff', borderRadius: 16, borderWidth: 1.5, borderColor: '#e7e5e4' },
  upiText: { fontSize: 13, fontWeight: '700', color: '#292524', marginTop: 8 },
  amount: { fontSize: 28, fontWeight: '900', color: '#15803d', marginTop: 4 },
  waitingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
    marginTop: 10,
    marginBottom: 14
  },
  waitingTxt: { fontSize: 12, fontWeight: '700', color: '#92400e' },
  paidBox: {
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1.5,
    borderColor: '#86efac',
    borderRadius: 20,
    paddingVertical: 24,
    paddingHorizontal: 28,
    marginBottom: 14,
    width: '100%'
  },
  tickCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#16a34a',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    elevation: 5
  },
  paymentDoneTitle: { fontSize: 25, fontWeight: '900', color: '#15803d' },
  paidAmount: { fontSize: 16, fontWeight: '800', color: '#166534', marginTop: 4 },
  paidSub: { fontSize: 12, color: '#4d7c0f', marginTop: 4 },
  summary: { width: '100%', backgroundColor: '#fafaf9', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#e7e5e4' },
  guestLine: { fontSize: 12, fontWeight: '700', color: '#44403c' },
  divider: { height: 1, backgroundColor: '#e7e5e4', marginVertical: 7 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  itemTxt: { fontSize: 14, color: '#1c1917', flex: 1 },
  itemPrice: { fontSize: 14, fontWeight: '700', color: '#1c1917' },
  footer: { flexDirection: 'row', padding: 14, gap: 8, borderTopWidth: 1, borderTopColor: '#e7e5e4' },
  waBtn: {
    flex: 1,
    backgroundColor: '#25D366',
    paddingVertical: 13,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6
  },
  waTxt: { color: '#fff', fontWeight: '800', fontSize: 15 },
  pdfBtn: {
    backgroundColor: '#78350f',
    paddingHorizontal: 14,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center'
  },
  doneBtn: { paddingHorizontal: 16, paddingVertical: 13, borderRadius: 12, backgroundColor: '#e7e5e4', justifyContent: 'center' },
  doneTxt: { fontWeight: '800', color: '#1c1917', fontSize: 14 }
});