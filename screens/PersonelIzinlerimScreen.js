import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

const PersonelIzinlerimScreen = () => {
  const [izinler, setIzinler] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyIzinler = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');

        // BACKEND ROTA TANIMINA GÖRE GÜNCELLEDİK:
        // Backend'de '/izin/listem/:personelId' olduğu için burayı ona göre eşliyoruz.
        const response = await api.get(`/personel/izin/listem/${userId}`);

        setIzinler(response.data);
      } catch (err) {
        console.error("İzinler getirilemedi", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyIzinler();
  }, []);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.tarih}>
        {item.BaslangicTarihi.split('T')[0]} - {item.BitisTarihi.split('T')[0]}
      </Text>
      <Text style={styles.aciklama}>{item.Aciklama}</Text>
      <View style={[styles.badge, { backgroundColor: item.Durum === 'Beklemede' ? '#ff9800' : '#4caf50' }]}>
        <Text style={styles.badgeText}>{item.Durum}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>İzin Taleplerim</Text>
      {loading ? <ActivityIndicator color="#64ffda" /> : (
        <FlatList
          data={izinler}
          keyExtractor={(item) => item.ID.toString()}
          renderItem={renderItem}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a192f', padding: 20 },
  title: { color: '#64ffda', fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  card: { backgroundColor: '#112240', padding: 15, borderRadius: 10, marginBottom: 10 },
  tarih: { color: '#ccd6f6', fontWeight: 'bold' },
  aciklama: { color: '#8892b0', marginTop: 5 },
  badge: { alignSelf: 'flex-start', padding: 4, borderRadius: 4, marginTop: 10 },
  badgeText: { color: 'white', fontSize: 12, fontWeight: 'bold' }
});

export default PersonelIzinlerimScreen;