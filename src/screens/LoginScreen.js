import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, Platform, StatusBar, Alert } from 'react-native';

const LoginScreen = ({ navigation }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [selectedRole, setSelectedRole] = useState(null); // 'agent', 'sales', 'dashboard'

    const handleLogin = () => {
        if (!selectedRole) {
            Alert.alert('Selection Required', 'Please select your role first.');
            return;
        }

        if (!username || !password) {
            Alert.alert('Missing Info', 'Please enter your username and password.');
            return;
        }

        // Simple mock authentication logic
        // For production, this would hit a /login endpoint on the backend
        if (selectedRole === 'agent' && username === 'agent001' && password === 'admin123') {
            navigation.navigate('Agent');
        } else if (selectedRole === 'sales' && username === 'sales001' && password === 'sales123') {
            navigation.navigate('Salesperson');
        } else if (selectedRole === 'dashboard' && username === 'admin' && password === 'admin123') {
            navigation.navigate('Dashboard');
        } else {
            Alert.alert('Login Failed', 'Invalid username or password for the selected role.');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>RFID System</Text>
                <Text style={styles.subtitle}>Secure Access Login</Text>
            </View>

            <View style={styles.loginForm}>
                <Text style={styles.label}>Select Role</Text>
                <View style={styles.rolePicker}>
                    <TouchableOpacity
                        style={[styles.roleBtn, selectedRole === 'agent' && styles.selectedAgent]}
                        onPress={() => setSelectedRole('agent')}
                    >
                        <Text style={[styles.roleBtnText, selectedRole === 'agent' && styles.whiteText]}>Agent</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.roleBtn, selectedRole === 'sales' && styles.selectedSales]}
                        onPress={() => setSelectedRole('sales')}
                    >
                        <Text style={[styles.roleBtnText, selectedRole === 'sales' && styles.whiteText]}>Seller</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.roleBtn, selectedRole === 'dashboard' && styles.selectedDashboard]}
                        onPress={() => setSelectedRole('dashboard')}
                    >
                        <Text style={[styles.roleBtnText, selectedRole === 'dashboard' && styles.whiteText]}>Admin</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Username</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter username"
                        value={username}
                        onChangeText={setUsername}
                        autoCapitalize="none"
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Password</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter password"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />
                </View>

                <TouchableOpacity style={styles.loginBtn} onPress={handleLogin}>
                    <Text style={styles.loginBtnText}>Login</Text>
                </TouchableOpacity>

                <View style={styles.infoBox}>
                    <Text style={styles.infoText}>💡 Demo Credentials:</Text>
                    <Text style={styles.infoSubText}>• Agent: agent001 / admin123</Text>
                    <Text style={styles.infoSubText}>• Seller: sales001 / sales123</Text>
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    },
    header: {
        padding: 40,
        alignItems: 'center',
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    subtitle: {
        fontSize: 16,
        color: '#64748b',
        marginTop: 5,
    },
    loginForm: {
        paddingHorizontal: 30,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#475569',
        marginBottom: 8,
    },
    inputGroup: {
        marginBottom: 20,
    },
    input: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        padding: 15,
        borderRadius: 10,
        fontSize: 16,
    },
    rolePicker: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 25,
    },
    roleBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        backgroundColor: '#fff',
        alignItems: 'center',
    },
    roleBtnText: {
        fontWeight: '600',
        color: '#64748b',
    },
    selectedAgent: { backgroundColor: '#3b82f6', borderColor: '#3b82f6' },
    selectedSales: { backgroundColor: '#10b981', borderColor: '#10b981' },
    selectedDashboard: { backgroundColor: '#8b5cf6', borderColor: '#8b5cf6' },
    whiteText: { color: '#fff' },
    loginBtn: {
        backgroundColor: '#0f172a',
        padding: 18,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 10,
    },
    loginBtnText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    infoBox: {
        marginTop: 30,
        padding: 15,
        backgroundColor: '#f1f5f9',
        borderRadius: 8,
    },
    infoText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#475569',
        marginBottom: 5,
    },
    infoSubText: {
        fontSize: 13,
        color: '#64748b',
    }
});

export default LoginScreen;
