import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SocketProvider } from './src/context/SocketContext';
import { ApiProvider } from './src/context/ApiContext';

import LoginScreen from './src/screens/LoginScreen';
import AgentTopUpScreen from './src/screens/AgentTopUpScreen';
import SalespersonPaymentScreen from './src/screens/SalespersonPaymentScreen';
import DashboardScreen from './src/screens/DashboardScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SocketProvider>
      <ApiProvider>
        <NavigationContainer>
          <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Agent" component={AgentTopUpScreen} />
            <Stack.Screen name="Salesperson" component={SalespersonPaymentScreen} />
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </ApiProvider>
    </SocketProvider>
  );
}
