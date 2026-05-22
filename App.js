import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// Ekranları içeri aktaralım
import LoginScreen from './screens/LoginScreen';
import DashboardScreen from './screens/DashboardScreen';
import ProfileScreen from './screens/ProfileScreen';
import PersonelListesiScreen from './screens/PersonelListesiScreen';
import BirimlerScreen from './screens/BirimlerScreen';
import UnvanlarScreen from './screens/UnvanlarScreen';
import GraphicsScreen from './screens/GraphicsScreen';
import UserManagementScreen from './screens/UserManagementScreen'; // Kullanıcı Yönetimi
import IzinTalepScreen from './screens/IzinTalepScreen'; // İzin Talep Ekranı
import AdminIzinYonetimiScreen from './screens/AdminIzinYonetimiScreen';
import PersonelIzinlerimScreen from './screens/PersonelIzinlerimScreen';
const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: '#0a192f' }
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="PersonelListesi" component={PersonelListesiScreen} />
        <Stack.Screen name="Birimler" component={BirimlerScreen} />
        <Stack.Screen name="Unvanlar" component={UnvanlarScreen} />
        <Stack.Screen name="Graphics" component={GraphicsScreen} />
        <Stack.Screen name="UserManagement" component={UserManagementScreen} />
        <Stack.Screen name="IzinTalep" component={IzinTalepScreen} />
        <Stack.Screen name="AdminIzinYonetimi" component={AdminIzinYonetimiScreen} />
        <Stack.Screen name="PersonelIzinlerim" component={PersonelIzinlerimScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}