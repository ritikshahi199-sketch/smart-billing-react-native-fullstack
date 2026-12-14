import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Alert,
  Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import api from '../api/client';

export default function ItemsScreen() {
  const [items, setItems] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState('Groceries');
  const [price, setPrice] = useState('');
  const [taxRate, setTaxRate] = useState('5');
  const [stock, setStock] = useState('50');

  const loadItems = async () => {
    try {
      const res = await api.get('/items');
      setItems(res.data);
    } catch (err) {
      console.log('Error loading items:', err.message);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadItems();
    }, [])
  );

  const handleAddItem = async () => {
    if (!name.trim() || !sku.trim() || !price) {
      Alert.alert('Validation', 'Name, SKU, and Price are required.');
      return;
    }
    try {
      await api.post('/items', {
        name: name.trim(),
        sku: sku.trim().toUpperCase(),
        category: category.trim() || 'General',
        price: Number(price),
        taxRate: Number(taxRate) || 0,
        stock: Number(stock) || 0
      });
      setModalVisible(false);
      setName('');
      setSku('');
      setPrice('');
      loadItems();
    } catch (err) {
      Alert.alert('Error', err.response?.data?.error || 'Could not add item.');
    }
  };

  const handleDelete = (id) => {
    Alert.alert('Delete Item', 'Remove this item from catalog?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await api.delete(`/items/${id}`);
          loadItems();
        }
      }
    ]);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.topBtn} onPress={() => setModalVisible(true)}>
        <Ionicons name="add-circle" size={22} color="#ffffff" />
        <Text style={styles.topBtnText}>Add New Catalog Item</Text>
      </TouchableOpacity>

      <FlatList
        data={items}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{item.name}</Text>
              <Text style={styles.sub}>
                SKU: {item.sku} | {item.category} | GST: {item.taxRate}%
              </Text>
              <Text style={styles.price}>
                ₹{item.price.toFixed(2)} • Stock: {item.stock} {item.unit}
              </Text>
            </View>
            <TouchableOpacity onPress={() => handleDelete(item._id)} style={styles.delBtn}>
              <Ionicons name="trash-outline" size={20} color="#dc2626" />
            </TouchableOpacity>
          </View>
        )}
      />

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.overlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add Product / Service</Text>
            <TextInput style={styles.input} placeholder="Item Name *" value={name} onChangeText={setName} />
            <TextInput style={styles.input} placeholder="SKU Code (e.g. GRO-109) *" value={sku} onChangeText={setSku} />
            <TextInput style={styles.input} placeholder="Category (e.g. Groceries)" value={category} onChangeText={setCategory} />
            <TextInput style={styles.input} placeholder="Price (₹) *" keyboardType="numeric" value={price} onChangeText={setPrice} />
            <TextInput style={styles.input} placeholder="GST Rate (%)" keyboardType="numeric" value={taxRate} onChangeText={setTaxRate} />
            <TextInput style={styles.input} placeholder="Initial Stock" keyboardType="numeric" value={stock} onChangeText={setStock} />

            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleAddItem}>
                <Text style={styles.saveText}>Save Item</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9', padding: 12 },
  topBtn: {
    flexDirection: 'row',
    backgroundColor: '#2563eb',
    padding: 14,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12
  },
  topBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 15 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  title: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  sub: { fontSize: 12, color: '#64748b', marginTop: 2 },
  price: { fontSize: 14, fontWeight: '700', color: '#16a34a', marginTop: 4 },
  delBtn: { padding: 8 },
  overlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.6)', justifyContent: 'center', padding: 16 },
  modalCard: { backgroundColor: '#ffffff', borderRadius: 16, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 14, color: '#0f172a' },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 10
  },
  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 6 },
  cancelBtn: { flex: 1, padding: 13, borderRadius: 10, backgroundColor: '#e2e8f0', alignItems: 'center' },
  cancelText: { fontWeight: '700', color: '#334155' },
  saveBtn: { flex: 1, padding: 13, borderRadius: 10, backgroundColor: '#2563eb', alignItems: 'center' },
  saveText: { fontWeight: '700', color: '#ffffff' }
});
