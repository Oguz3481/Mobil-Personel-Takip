import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

const LoginScreen = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert("Hata", "Lütfen tüm alanları doldurun.");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/auth/login', {
        KullaniciAdi: username,
        Sifre: password
      });

      if (response.data.status === "Success") {
        // Verileri telefon hafızasına kaydet (Web'deki localStorage gibi)
        await AsyncStorage.setItem('userId', String(response.data.ID));
        await AsyncStorage.setItem('userRole', response.data.Rol);

        // Giriş başarılı, Dashboard'a yönlendir
        navigation.replace('Dashboard');
      }
    } catch (error) {
      Alert.alert("Giriş Başarısız", "Kullanıcı adı veya şifre hatalı.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>P-TAKİP</Text>
      <Text style={styles.subtitle}>Mobil Yönetim Paneli</Text>

      <TextInput
        style={styles.input}
        placeholder="Kullanıcı Adı"
        placeholderTextColor="#8892b0"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Şifre"
        placeholderTextColor="#8892b0"
        value={password}
        onChangeText={setPassword}
        secureTextEntry // Şifreyi gizler
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#0a192f" />
        ) : (
          <Text style={styles.buttonText}>Giriş Yap</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a192f', justifyContent: 'center', padding: 30 },
  logo: { fontSize: 32, fontWeight: 'bold', color: '#64ffda', textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#8892b0', textAlign: 'center', marginBottom: 40 },
  input: {
    backgroundColor: '#112240',
    color: '#ccd6f6',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#233554'
  },
  button: {
    backgroundColor: '#64ffda',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10
  },
  buttonText: { color: '#0a192f', fontWeight: 'bold', fontSize: 16 }
});

export default LoginScreen;