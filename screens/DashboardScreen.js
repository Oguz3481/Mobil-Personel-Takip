import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, ActivityIndicator, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

const DashboardScreen = ({ navigation }) => {
  const [stats, setStats] = useState({ toplamPersonel: 0, toplamMaas: 0, aktifBirim: 0 });
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState('');
  const [userName, setUserName] = useState('Kullanıcı'); // Hoş geldin kısmını güzelleştirmek için

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Bilgileri AsyncStorage'dan alıyoruz
      const savedRole = await AsyncStorage.getItem('userRole');
      const savedName = await AsyncStorage.getItem('userName'); // Login'de kaydettiğini varsayıyorum

      setRole(savedRole);
      if (savedName) setUserName(savedName);

      // Sadece Admin ise istatistikleri çek (Personel ise gereksiz API isteği atma)
      if (savedRole === 'Admin') {
        const [pRes, bRes] = await Promise.all([
          api.get('/personel'),
          api.get('/personel/birimler')
        ]);

        const personelListesi = pRes.data;
        const toplamMaas = personelListesi.reduce((toplam, p) => toplam + (p.Maas || 0), 0);

        setStats({
          toplamPersonel: personelListesi.length,
          toplamMaas: toplamMaas,
          aktifBirim: bRes.data.length
        });
      }
    } catch (err) {
      console.error("Veri yükleme hatası:", err);
      // Alert.alert("Hata", "Veriler yüklenirken bir sorun oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert("Çıkış", "Oturumu kapatmak istediğinize emin misiniz?", [
      { text: "Vazgeç", style: "cancel" },
      {
        text: "Evet", onPress: async () => {
          await AsyncStorage.clear();
          navigation.replace('Login');
        }
      }
    ]);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#64ffda" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>

        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hoş Geldin,</Text>
            <Text style={styles.brandName}>{userName}</Text>
            <Text style={styles.roleBadge}>{role === 'Admin' ? '🛡️ Yönetici' : '👤 Personel'}</Text>
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>Çıkış</Text>
          </TouchableOpacity>
        </View>

        {/* SADECE ADMIN İÇİN İSTATİSTİKLER */}
        {role === 'Admin' && (
          <View style={styles.statsContainer}>
            <View style={styles.card}>
              <Text style={styles.emoji}>👥</Text>
              <Text style={styles.cardValue}>{stats.toplamPersonel}</Text>
              <Text style={styles.cardTitle}>Personel</Text>
            </View>
            <View style={[styles.card, { borderColor: '#64ffda' }]}>
              <Text style={styles.emoji}>💰</Text>
              <Text style={styles.cardValue}>{stats.toplamMaas.toLocaleString('tr-TR')} ₺</Text>
              <Text style={styles.cardTitle}>Aylık Gider</Text>
            </View>
          </View>
        )}

        <Text style={styles.sectionTitle}>İşlem Menüsü</Text>

        {/* --- ADMIN BUTONLARI --- */}
        {role === 'Admin' && (
          <>
            <TouchableOpacity style={[styles.actionButton, { borderLeftColor: '#ff9800' }]} onPress={() => navigation.navigate('AdminIzinYonetimi')}>
              <Text style={styles.actionButtonText}>📩 Gelen İzin Talepleri</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('Graphics')}>
              <Text style={styles.actionButtonText}>📈 Sistem Analizi (Grafikler)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('PersonelListesi')}>
              <Text style={styles.actionButtonText}>📊 Personel Yönetimi</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('UserManagement')}>
              <Text style={styles.actionButtonText}>🔑 Kullanıcı Hesap Yönetimi</Text>
            </TouchableOpacity>
          </>
        )}

        {/* --- PERSONEL BUTONLARI --- */}
        {role === 'Personel' && (
          <>
            <TouchableOpacity style={[styles.actionButton, { borderLeftColor: '#ff9800' }]} onPress={() => navigation.navigate('IzinTalep')}>
              <Text style={styles.actionButtonText}>📅 Yeni İzin Talebi Oluştur</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionButton, { borderLeftColor: '#2196F3' }]} onPress={() => navigation.navigate('PersonelIzinlerim')}>
              <Text style={styles.actionButtonText}>📋 İzin Geçmişim ve Durumu</Text>
            </TouchableOpacity>
          </>
        )}

        {/* GENEL BUTONLAR */}
        <TouchableOpacity style={[styles.actionButton, { borderLeftColor: '#64ffda' }]} onPress={() => navigation.navigate('Profile')}>
          <Text style={styles.actionButtonText}>👤 Profil Ayarlarım</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0a192f' },
  container: { flex: 1, paddingHorizontal: 20 },
  loadingContainer: { flex: 1, backgroundColor: '#0a192f', justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 20, marginBottom: 30 },
  greeting: { color: '#8892b0', fontSize: 16 },
  brandName: { color: '#64ffda', fontSize: 24, fontWeight: 'bold' },
  roleBadge: { color: '#8892b0', fontSize: 12, marginTop: 4, fontStyle: 'italic' },
  logoutBtn: { backgroundColor: 'rgba(255, 77, 77, 0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  logoutText: { color: '#ff4d4d', fontWeight: 'bold' },
  statsContainer: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  card: { flex: 1, backgroundColor: '#112240', padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#233554', alignItems: 'center' },
  emoji: { fontSize: 24, marginBottom: 5 },
  cardValue: { color: '#ccd6f6', fontSize: 18, fontWeight: 'bold' },
  cardTitle: { color: '#8892b0', fontSize: 12, textAlign: 'center' },
  sectionTitle: { color: '#ccd6f6', fontSize: 18, fontWeight: 'bold', marginTop: 20, marginBottom: 15 },
  actionButton: { backgroundColor: '#112240', padding: 16, borderRadius: 10, marginBottom: 12, borderLeftWidth: 4, borderLeftColor: '#233554' },
  actionButtonText: { color: '#64ffda', fontSize: 15, fontWeight: '600' }
});

export default DashboardScreen;