import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, RefreshControl, Platform, StatusBar } from 'react-native';
import { useSocket } from '../context/SocketContext';
import { useApi } from '../context/ApiContext';

const DashboardScreen = ({ navigation }) => {
    const { isConnected, transactionUpdate } = useSocket();
    const { fetchStats } = useApi();

    const [stats, setStats] = useState({ totalCards: 0, totalVolume: 0, totalTxs: 0, transactions: [] });
    const [refreshing, setRefreshing] = useState(false);

    const loadData = useCallback(async () => {
        const data = await fetchStats();
        setStats(data);
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // Optionally reload on new socket event
    useEffect(() => {
        if (transactionUpdate) {
            loadData();
        }
    }, [transactionUpdate, loadData]);

    const onRefresh = async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    };

    const topUps = stats.transactions.filter(t => t.type === 'TOPUP').length;
    const payments = stats.transactions.filter(t => t.type === 'PAYMENT').length;

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Text style={styles.backText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>System Dashboard</Text>
            </View>

            <ScrollView
                style={styles.content}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                <View style={styles.statusRow}>
                    <Text style={styles.statusLabel}>Live System Status: </Text>
                    <Text style={[styles.statusValue, isConnected ? styles.online : styles.offline]}>
                        {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
                    </Text>
                </View>

                <View style={styles.statsGrid}>
                    <View style={[styles.statCard, { borderTopColor: '#3b82f6', borderTopWidth: 4 }]}>
                        <Text style={styles.statLabel}>Total Cards</Text>
                        <Text style={styles.statValue}>{stats.totalCards}</Text>
                    </View>

                    <View style={[styles.statCard, { borderTopColor: '#10b981', borderTopWidth: 4 }]}>
                        <Text style={styles.statLabel}>Total Wallet Balance</Text>
                        <Text style={styles.statValue}>${stats.totalVolume.toFixed(2)}</Text>
                    </View>
                </View>

                <View style={styles.statsGrid}>
                    <View style={[styles.statCard, { borderTopColor: '#f59e0b', borderTopWidth: 4 }]}>
                        <Text style={styles.statLabel}>Total Txns</Text>
                        <Text style={styles.statValue}>{stats.totalTxs}</Text>
                    </View>

                    <View style={[styles.statCard, { borderTopColor: '#8b5cf6', borderTopWidth: 4 }]}>
                        <Text style={styles.statLabel}>Metrics</Text>
                        <Text style={styles.metricText}>⬆️ {topUps} Top-ups</Text>
                        <Text style={styles.metricText}>⬇️ {payments} Payments</Text>
                    </View>
                </View>

                <Text style={styles.sectionTitle}>Recent Transactions</Text>
                <View style={styles.transactionsList}>
                    {stats.transactions.slice(0, 10).map((tx, idx) => {
                        const isTopup = tx.type === 'TOPUP';
                        return (
                            <View key={idx} style={styles.txItem}>
                                <View style={styles.txIcon}>
                                    <Text>{isTopup ? '↑' : '↓'}</Text>
                                </View>
                                <View style={styles.txInfo}>
                                    <Text style={styles.txDesc}>{tx.description || tx.type}</Text>
                                    <Text style={styles.txTime}>{new Date(tx.timestamp).toLocaleString()}</Text>
                                </View>
                                <Text style={[styles.txAmount, isTopup ? styles.positive : styles.negative]}>
                                    {isTopup ? '+' : '-'}${tx.amount.toFixed(2)}
                                </Text>
                            </View>
                        )
                    })}
                </View>

            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8fafc', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0, },
    header: { padding: 15, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
    title: { fontSize: 18, fontWeight: 'bold' },
    backBtn: { marginRight: 15 },
    backText: { color: '#3b82f6', fontSize: 16 },
    content: { padding: 15 },
    statusRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, backgroundColor: '#fff', padding: 15, borderRadius: 8 },
    statusLabel: { fontSize: 14, color: '#64748b' },
    statusValue: { fontSize: 14, fontWeight: 'bold' },
    online: { color: '#10b981' },
    offline: { color: '#ef4444' },
    statsGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
    statCard: { flex: 1, backgroundColor: '#fff', padding: 20, borderRadius: 12, marginHorizontal: 5, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
    statLabel: { fontSize: 13, color: '#64748b', marginBottom: 8 },
    statValue: { fontSize: 24, fontWeight: 'bold', color: '#0f172a' },
    metricText: { fontSize: 14, color: '#334155', marginTop: 4, fontWeight: '500' },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginVertical: 15, color: '#1e293b' },
    transactionsList: { backgroundColor: '#fff', borderRadius: 12, padding: 10 },
    txItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
    txIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center', marginRight: 15 },
    txInfo: { flex: 1 },
    txDesc: { fontSize: 14, fontWeight: '600', color: '#334155' },
    txTime: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
    txAmount: { fontSize: 14, fontWeight: 'bold' },
    positive: { color: '#10b981' },
    negative: { color: '#ef4444' }
});

export default DashboardScreen;
