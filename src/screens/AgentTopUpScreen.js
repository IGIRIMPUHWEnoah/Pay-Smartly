import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, Alert, Platform, StatusBar } from 'react-native';
import { useSocket } from '../context/SocketContext';
import { useApi } from '../context/ApiContext';

const AgentTopUpScreen = ({ navigation }) => {
    const { cardStatus, cardBalance } = useSocket();
    const { topupCard, fetchCard } = useApi();

    const [uid, setUid] = useState('');
    const [holderName, setHolderName] = useState('');
    const [balance, setBalance] = useState(0);
    const [amount, setAmount] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [isNewUser, setIsNewUser] = useState(false);

    useEffect(() => {
        if (cardStatus && cardStatus.uid) {
            setUid(cardStatus.uid);
            setBalance(cardStatus.balance || 0);

            // Attempt to fetch full details
            fetchCard(cardStatus.uid)
                .then(data => {
                    setHolderName(data.holderName);
                    setIsNewUser(data.holderName === 'New User');
                    setBalance(data.balance);
                })
                .catch(err => {
                    console.log('Card not deeply found, marking as new user');
                    setIsNewUser(true);
                    setHolderName('');
                });
        }
    }, [cardStatus]);

    useEffect(() => {
        if (cardBalance && cardBalance.uid === uid) {
            setBalance(cardBalance.new_balance || cardBalance.newBalance);
        }
    }, [cardBalance]);

    const handleTopup = async () => {
        if (!uid) {
            Alert.alert('Error', 'Please scan a card first.');
            return;
        }
        const topupAmount = parseFloat(amount);
        if (isNaN(topupAmount) || topupAmount <= 0) {
            Alert.alert('Error', 'Please enter a valid amount.');
            return;
        }

        if (isNewUser && !holderName.trim()) {
            Alert.alert('Error', 'Holder name is required for new cards');
            return;
        }

        try {
            setIsProcessing(true);
            const res = await topupCard(uid, topupAmount, holderName);
            Alert.alert('Success', `Successfully topped up $${topupAmount.toFixed(2)}`);
            setAmount('');
            setBalance(res.card.balance);
            setHolderName(res.card.holderName);
            setIsNewUser(false);
        } catch (err) {
            Alert.alert('Failed', err.toString());
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Text style={styles.backText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Agent: Wallet Top-Up</Text>
            </View>

            <View style={styles.cardSection}>
                {uid ? (
                    <View style={styles.scannedCard}>
                        <Text style={styles.cardTitle}>Card Detected</Text>
                        <Text style={styles.uidText}>UID: {uid}</Text>
                        {isNewUser ? (
                            <TextInput
                                style={styles.nameInput}
                                placeholder="Enter Holder Name"
                                value={holderName}
                                onChangeText={setHolderName}
                            />
                        ) : (
                            <Text style={styles.holderText}>Holder: {holderName}</Text>
                        )}
                        <Text style={styles.balanceText}>Current Balance: ${parseFloat(balance).toFixed(2)}</Text>
                    </View>
                ) : (
                    <View style={styles.waitingCard}>
                        <Text style={styles.waitingIcon}>📡</Text>
                        <Text style={styles.waitingText}>Waiting for RFID Scan...</Text>
                    </View>
                )}
            </View>

            <View style={styles.topupSection}>
                <Text style={styles.sectionLabel}>Top-Up Amount ($)</Text>
                <TextInput
                    style={styles.amountInput}
                    placeholder="0.00"
                    value={amount}
                    onChangeText={setAmount}
                    keyboardType="numeric"
                />
                <TouchableOpacity
                    style={[styles.topupBtn, (!uid || isProcessing) && styles.disabledBtn]}
                    onPress={handleTopup}
                    disabled={!uid || isProcessing}
                >
                    <Text style={styles.topupBtnText}>{isProcessing ? 'Processing...' : 'Process Top-Up'}</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f1f5f9', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0, },
    header: { padding: 20, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
    title: { fontSize: 20, fontWeight: 'bold' },
    backBtn: { marginRight: 15 },
    backText: { color: '#3b82f6', fontSize: 16 },
    cardSection: { padding: 20 },
    waitingCard: { backgroundColor: '#fff', padding: 40, borderRadius: 12, alignItems: 'center', borderWidth: 2, borderColor: '#e2e8f0', borderStyle: 'dashed' },
    waitingIcon: { fontSize: 40, marginBottom: 10 },
    waitingText: { color: '#64748b', fontSize: 16 },
    scannedCard: { backgroundColor: '#3b82f6', padding: 20, borderRadius: 16, shadowColor: '#3b82f6', shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
    cardTitle: { color: '#dbeafe', fontSize: 14, fontWeight: 'bold', marginBottom: 15 },
    uidText: { color: '#fff', fontSize: 16, fontFamily: 'monospace', marginBottom: 10 },
    nameInput: { backgroundColor: 'rgba(255,255,255,0.2)', color: '#fff', padding: 10, borderRadius: 8, fontSize: 16, marginBottom: 10 },
    holderText: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 5 },
    balanceText: { color: '#eff6ff', fontSize: 24, fontWeight: 'bold', marginTop: 10 },
    topupSection: { padding: 20, backgroundColor: '#fff', marginHorizontal: 20, borderRadius: 16, elevation: 2 },
    sectionLabel: { fontSize: 14, color: '#64748b', marginBottom: 10, fontWeight: 'bold' },
    amountInput: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 15, fontSize: 24, fontWeight: 'bold', color: '#0f172a', textAlign: 'center', marginBottom: 20 },
    topupBtn: { backgroundColor: '#10b981', padding: 16, borderRadius: 8, alignItems: 'center' },
    disabledBtn: { backgroundColor: '#94a3b8' },
    topupBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});

export default AgentTopUpScreen;
