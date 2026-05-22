import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, Alert, SafeAreaView
} from 'react-native';
import api from '../services/api';

const AdminIzinYonetimiScreen = ({ navigation }) => {
  const [talepler, setTalepler] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sayfa her açıldığında verileri çek
  useEffect(() => {
    fetchTalepler();
  }, []);

  const fetchTalepler = async () => {
    try {
      setLoading(true);
      // Backend'de yazdığımız 'getAllIzinler' rotasına istek atıyoruz
      const response = await api.get('/personel/izin/hepsi');
      setTalepler(response.data);
    } catch (err) {
      console.error("İzinler çekilemedi:", err);
      Alert.alert("Hata", "İzin talepleri listelenirken bir sorun oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleKarar = async (id, karar) => {
    try {
      // Backend'e durumu gönder (Onaylandı veya Reddedildi)
      const response = await api.put(`/personel/izin/durum/${id}`, { durum: karar });

      if (response.data.success) {
        // KARAR NE OLURSA OLSUN (Onay/Red), listeden bu ID'yi çıkar
        setTalepler(prev => prev.filter(item => item.ID !== id));

        Alert.alert("İşlem Tamam", `Talep ${karar.toLowerCase()} ve listeden kaldırıldı.`);
      }
    } catch (err) {
      Alert.alert("Hata", "Sunucuya ulaşılamadı.");
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.personelAd}>{item.Ad} {item.Soyad}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.Durum}</Text>
        </View>
      </View>

      <Text style={styles.tarihText}>
        📅 {item.BaslangicTarihi.split('T')[0]} ➔ {item.BitisTarihi.split('T')[0]}
      </Text>
      <Text style={styles.aciklama}>{item.Aciklama || "Açıklama belirtilmemiş."}</Text>

      <View style={styles.buttonGroup}>
        <TouchableOpacity
          style={[styles.btn, styles.onayBtn]}
          onPress={() => handleKarar(item.ID, 'Onaylandı')}
        >
          <Text style={styles.btnText}>Onayla</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, styles.redBtn]}
          onPress={() => handleKarar(item.ID, 'Reddedildi')}
        >
          <Text style={styles.btnText}>Reddet</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Gelen İzin Talepleri</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#64ffda" />
        </View>
      ) : (
        <FlatList
          data={talepler}
          keyExtractor={(item) => item.ID.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Bekleyen izin talebi bulunmuyor.</Text>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a192f' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#112240' },
  backBtn: { marginRight: 15 },
  backText: { color: '#64ffda', fontSize: 35, lineHeight: 35 },
  title: { color: '#ccd6f6', fontSize: 20, fontWeight: 'bold' },
  listContent: { padding: 20 },
  card: { backgroundColor: '#112240', borderRadius: 12, padding: 15, marginBottom: 15, borderWidth: 1, borderColor: '#233554' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  personelAd: { color: '#64ffda', fontSize: 16, fontWeight: 'bold' },
  badge: { backgroundColor: 'rgba(100, 255, 218, 0.1)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  badgeText: { color: '#64ffda', fontSize: 10, fontWeight: 'bold' },
  tarihText: { color: '#8892b0', fontSize: 14, marginBottom: 8 },
  aciklama: { color: '#ccd6f6', fontSize: 14, lineHeight: 20, marginBottom: 15 },
  buttonGroup: { flexDirection: 'row', gap: 10 },
  btn: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center' },
  onayBtn: { backgroundColor: '#2e7d32' },
  redBtn: { backgroundColor: '#c62828' },
  btnText: { color: '#fff', fontWeight: 'bold' },
  emptyText: { color: '#8892b0', textAlign: 'center', marginTop: 50, fontSize: 16 }
});

export default AdminIzinYonetimiScreen;