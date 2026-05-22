import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, SafeAreaView, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

const IzinTalepScreen = ({ navigation }) => {
  const [baslangic, setBaslangic] = useState('');
  const [bitis, setBitis] = useState('');
  const [aciklama, setAciklama] = useState('');
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const getUserId = async () => {
      const id = await AsyncStorage.getItem('userId');
      setUserId(id);
    };
    getUserId();
  }, []);

  const handleTalepGonder = async () => {
    if (!baslangic || !bitis || !aciklama) {
      Alert.alert("Hata", "Lütfen tüm alanları doldurun.");
      return;
    }

    setLoading(true);
    try {
      // 1. ADRES DÜZELTMESİ: '/personel/izin/talep' yaptık (Backend ile aynı olmalı)
      const response = await api.post('/personel/izin/talep', {
        PersonelId: userId, // 2. İSİM DÜZELTMESİ: Backend 'PersonelId' bekliyor (küçük 'd')
        BaslangicTarihi: baslangic,
        BitisTarihi: bitis,
        Aciklama: aciklama
      });

      if (response.data.success) {
        Alert.alert("Başarılı", "İzin talebiniz yöneticiye iletildi.");
        navigation.goBack();
      }
    } catch (err) {
      console.error("Axios Hatası:", err.response ? err.response.data : err.message);
      Alert.alert("Hata", "Talep gönderilemedi. Sunucu yolunu kontrol edin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backBtn}>← Geri</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Yeni İzin Talebi</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Başlangıç Tarihi (Örn: 2024-06-01)</Text>
        <TextInput
          style={styles.input}
          placeholder="YYYY-AA-GG"
          placeholderTextColor="#8892b0"
          value={baslangic}
          onChangeText={setBaslangic}
        />

        <Text style={styles.label}>Bitiş Tarihi (Örn: 2024-06-05)</Text>
        <TextInput
          style={styles.input}
          placeholder="YYYY-AA-GG"
          placeholderTextColor="#8892b0"
          value={bitis}
          onChangeText={setBitis}
        />

        <Text style={styles.label}>İzin Nedeni / Açıklama</Text>
        <TextInput
          style={[styles.input, { height: 100 }]}
          multiline
          placeholder="İzin alma sebebinizi yazınız..."
          placeholderTextColor="#8892b0"
          value={aciklama}
          onChangeText={setAciklama}
        />

        <TouchableOpacity
          style={styles.submitBtn}
          onPress={handleTalepGonder}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#0a192f" /> : <Text style={styles.submitText}>Talebi Gönder</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a192f', padding: 20 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 20, marginBottom: 30 },
  backBtn: { color: '#64ffda', fontSize: 16 },
  title: { color: '#ccd6f6', fontSize: 22, fontWeight: 'bold' },
  form: { gap: 15 },
  label: { color: '#64ffda', fontSize: 14, marginBottom: 5 },
  input: { backgroundColor: '#112240', color: '#ccd6f6', padding: 15, borderRadius: 10, borderWidth: 1, borderColor: '#233554' },
  submitBtn: { backgroundColor: '#64ffda', padding: 18, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  submitText: { color: '#0a192f', fontWeight: 'bold', fontSize: 16 }
});

export default IzinTalepScreen;