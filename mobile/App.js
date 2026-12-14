import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

import BillingScreen from './src/screens/BillingScreen';
import InvoicesHistoryScreen from './src/screens/InvoicesHistoryScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerStyle: { backgroundColor: '#fef3c7' },
          headerTitleStyle: { fontWeight: '900', color: '#451a03' },
          tabBarActiveTintColor: '#78350f',
          tabBarInactiveTintColor: '#78716c',
          tabBarIcon: ({ color, size }) => {
            const iconName = route.name === 'RoofTale Menu' ? 'restaurant-outline' : 'qr-code-outline';
            return <Ionicons name={iconName} size={size} color={color} />;
          }
        })}
      >
        <Tab.Screen name="RoofTale Menu" component={BillingScreen} />
        <Tab.Screen name="Bills & QR" component={InvoicesHistoryScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}