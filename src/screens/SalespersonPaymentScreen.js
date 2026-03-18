import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, FlatList, Alert, Platform, StatusBar } from 'react-native';
import { useSocket } from '../context/SocketContext';
import { useApi } from '../context/ApiContext';

const SalespersonPaymentScreen = ({ navigation }) => {
    const { cardStatus, cardBalance } = useSocket();
    const { fetchProducts, payProduct } = useApi();

    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [uid, setUid] = useState('');
    const [balance, setBalance] = useState(0);
    const [isProcessing, setIsProcessing] = useState(false);

    useEffect(() => {
        loadProducts();
    }, []);

    useEffect(() => {
        if (cardStatus && cardStatus.uid) {
            setUid(cardStatus.uid);
            setBalance(cardStatus.balance || 0);
        }
    }, [cardStatus]);

    useEffect(() => {
        if (cardBalance && cardBalance.uid === uid) {
            setBalance(cardBalance.new_balance || cardBalance.newBalance);
        }
    }, [cardBalance]);

    const loadProducts = async () => {
        const data = await fetchProducts();
        setProducts(data);
    };

    const addToCart = (product) => {
        setCart(prev => {
            const existing = prev.find(p => p._id === product._id);
            if (existing) {
                return prev.map(p => p._id === product._id ? { ...p, qty: p.qty + 1 } : p);
            }
            return [...prev, { ...product, qty: 1 }];
        });
    };

    const removeFromCart = (productId) => {
        setCart(prev => prev.filter(p => p._id !== productId));
    };

    const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    const handlePayment = async () => {
        if (!uid) {
            Alert.alert('Scan required', 'Please tap a card to the reader first');
            return;
        }
        if (cart.length === 0) return;

        setIsProcessing(true);
        let allSuccess = true;

        for (const item of cart) {
            try {
                await payProduct(uid, item._id, item.qty);
            } catch (err) {
                allSuccess = false;
                Alert.alert('Payment Error', err.toString());
                break;
            }
        }

        if (allSuccess) {
            Alert.alert('Success', 'Payment processed successfully!');
            setCart([]);
        }
        setIsProcessing(false);
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Text style={styles.backText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Salesperson: Payment</Text>
            </View>

            <View style={styles.topBar}>
                <View style={styles.cardInfo}>
                    {uid ? (
                        <View>
                            <Text style={styles.cardInfoTitle}>Card detected</Text>
                            <Text style={styles.cardInfoText}>{uid} • ${parseFloat(balance).toFixed(2)}</Text>
                        </View>
                    ) : (
                        <Text style={styles.waitingText}>Waiting for Card Scan...</Text>
                    )}
                </View>
            </View>

            <View style={styles.content}>
                <View style={styles.productsSection}>
                    <Text style={styles.sectionTitle}>Products</Text>
                    <FlatList
                        data={products}
                        keyExtractor={item => item._id}
                        numColumns={2}
                        renderItem={({ item }) => (
                            <TouchableOpacity style={styles.productCard} onPress={() => addToCart(item)}>
                                <Text style={styles.productEmoji}>{item.emoji || '📦'}</Text>
                                <Text style={styles.productName}>{item.name}</Text>
                                <Text style={styles.productPrice}>${item.price.toFixed(2)}</Text>
                            </TouchableOpacity>
                        )}
                    />
                </View>

                <View style={styles.cartSection}>
                    <Text style={styles.sectionTitle}>Current Sale</Text>
                    {cart.length === 0 ? (
                        <Text style={styles.emptyCart}>Cart is empty</Text>
                    ) : (
                        <FlatList
                            data={cart}
                            keyExtractor={item => item._id}
                            renderItem={({ item }) => (
                                <View style={styles.cartItem}>
                                    <View style={styles.cartItemInfo}>
                                        <Text style={styles.cartItemName}>{item.name} (x{item.qty})</Text>
                                        <Text style={styles.cartItemPrice}>${(item.price * item.qty).toFixed(2)}</Text>
                                    </View>
                                    <TouchableOpacity onPress={() => removeFromCart(item._id)}>
                                        <Text style={styles.removeText}>X</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        />
                    )}
                    <View style={styles.cartFooter}>
                        <Text style={styles.cartTotalText}>Total: ${cartTotal.toFixed(2)}</Text>
                        <TouchableOpacity
                            style={[styles.payBtn, (cart.length === 0 || !uid || isProcessing) && styles.disabledBtn]}
                            disabled={cart.length === 0 || !uid || isProcessing}
                            onPress={handlePayment}
                        >
                            <Text style={styles.payBtnText}>{isProcessing ? 'Processing...' : 'Complete Payment'}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8fafc', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0, },
    header: { padding: 15, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
    title: { fontSize: 18, fontWeight: 'bold' },
    backBtn: { marginRight: 15 },
    backText: { color: '#3b82f6', fontSize: 16 },
    topBar: { backgroundColor: '#1e293b', padding: 15 },
    cardInfoTitle: { color: '#94a3b8', fontSize: 12, textTransform: 'uppercase' },
    cardInfoText: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginTop: 4 },
    waitingText: { color: '#cbd5e1', fontSize: 14, fontStyle: 'italic' },
    content: { flex: 1, flexDirection: Platform.OS === 'web' || Platform.isPad ? 'row' : 'column' },
    productsSection: { flex: 2, padding: 15 },
    sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 10, color: '#334155' },
    productCard: { flex: 1, backgroundColor: '#fff', padding: 15, borderRadius: 12, margin: 5, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
    productEmoji: { fontSize: 30, marginBottom: 8 },
    productName: { fontSize: 14, fontWeight: '600', textAlign: 'center' },
    productPrice: { fontSize: 14, color: '#64748b', marginTop: 4 },
    cartSection: { flex: 1, backgroundColor: '#fff', padding: 15, borderLeftWidth: 1, borderLeftColor: '#f1f5f9' },
    emptyCart: { textAlign: 'center', color: '#94a3b8', marginTop: 20 },
    cartItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
    cartItemName: { fontSize: 14, fontWeight: '500' },
    cartItemPrice: { fontSize: 14, color: '#64748b' },
    removeText: { color: '#ef4444', fontWeight: 'bold', fontSize: 16, padding: 5 },
    cartFooter: { marginTop: 20, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#e2e8f0' },
    cartTotalText: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
    payBtn: { backgroundColor: '#10b981', padding: 15, borderRadius: 8, alignItems: 'center' },
    disabledBtn: { backgroundColor: '#cbd5e1' },
    payBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});

export default SalespersonPaymentScreen;
