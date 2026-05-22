import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Alert, ActivityIndicator, SafeAreaView, FlatList, KeyboardAvoidingView, Platform
} from 'react-native';
import api from '../services/api';

const UnvanlarScreen = () => {
  const [unvanlar, setUnvanlar] = useState([]);
  const [yeniUnvanAdi, setYeniUnvanAdi] = useState('');
  const [loading, setLoading] = useState(true);
  const [duzenlemeModu, setDuzenlemeModu] = useState(false);
  const [guncellenecekId, setGuncellenecekId] = useState(null);

  useEffect(() => {
    unvanlariGetir();
  }, []);

  const unvanlariGetir = async () => {
    try {
      setLoading(true);
      const res = await api.get('/personel/unvanlar');
      setUnvanlar(res.data);
    } catch (error) {
      Alert.alert("Hata", "Unvanlar listesi alınamadı.");
    } finally {
      setLoading(false);
    }
  };

  const handleKaydet = async () => {
    if (!yeniUnvanAdi.trim()) {
      return Alert.alert("Uyarı", "Lütfen bir unvan adı girin.");
    }

    try {
      if (duzenlemeModu) {
        await api.put(`/personel/unvanlar/${guncellenecekId}`, { UnvanAdi: yeniUnvanAdi });
        Alert.alert("Başarılı", "Unvan güncellendi.");
      } else {
        await api.post('/personel/unvanlar', { UnvanAdi: yeniUnvanAdi });
        Alert.alert("Başarılı", "Yeni unvan eklendi.");
      }
      formuTemizle();
      unvanlariGetir();
    } catch (error) {
      Alert.alert("Hata", "İşlem sırasında bir sorun oluştu.");
    }
  };

  const handleSil = (id) => {
    Alert.alert(
      "Emin misiniz?",
      "Bu unvanı silmek istiyor musunuz? (Not: Bu unvana bağlı personel varsa silme işlemi başarısız olabilir.)",
      [
        { text: "Vazgeç", style: "cancel" },
        {
          text: "Sil",
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/personel/unvanlar/${id}`);
              unvanlariGetir();
            } catch (err) {
              Alert.alert("Silme Hatası", "Bu unvana sahip personeller olduğu için silinemez.");
            }
          }
        }
      ]
    );
  };

  const handleDuzenleModu = (u) => {
    setDuzenlemeModu(true);
    setGuncellenecekId(u.ID);
    setYeniUnvanAdi(u.UnvanAdi);
  };

  const formuTemizle = () => {
    setYeniUnvanAdi('');
    setDuzenlemeModu(false);
    setGuncellenecekId(null);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View style={styles.container}>

          {/* ÜST EKLEME/DÜZENLEME FORMU */}
          <View style={styles.addCard}>
            <Text style={styles.cardTitle}>
              {duzenlemeModu ? "🎖️ Unvanı Güncelle" : "🎖️ Yeni Unvan Tanımla"}
            </Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                placeholder="Örn: Kıdemli Yazılım Geliştirici"
                placeholderTextColor="#8892b0"
                value={yeniUnvanAdi}
                onChangeText={setYeniUnvanAdi}
              />
              <TouchableOpacity style={styles.addButton} onPress={handleKaydet}>
                <Text style={styles.addButtonText}>{duzenlemeModu ? "GÜNCELLE" : "EKLE"}</Text>
              </TouchableOpacity>
            </View>
            {duzenlemeModu && (
              <TouchableOpacity style={styles.cancelBtn} onPress={formuTemizle}>
                <Text style={styles.cancelBtnText}>Vazgeç ve Temizle</Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.listLabel}>Mevcut Unvanlar ({unvanlar.length})</Text>

          {loading ? (
            <ActivityIndicator size="large" color="#64ffda" style={{ marginTop: 20 }} />
          ) : (
            <FlatList
              data={unvanlar}
              keyExtractor={item => item.ID.toString()}
              renderItem={({ item }) => (
                <View style={styles.unvanCard}>
                  <Text style={styles.unvanName}>{item.UnvanAdi}</Text>
                  <View style={styles.actionGroup}>
                    <TouchableOpacity
                      onPress={() => handleDuzenleModu(item)}
                      style={styles.actionEdit}
                    >
                      <Text style={styles.actionEditText}>Düzenle</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleSil(item.ID)}
                      style={styles.actionDelete}
                    >
                      <Text style={styles.actionDeleteText}>Sil</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
              ListEmptyComponent={<Text style={styles.emptyText}>Henüz unvan tanımlanmamış.</Text>}
            />
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0a192f' },
  container: { flex: 1, padding: 16 },

  // Form Stilleri
  addCard: {
    backgroundColor: '#112240',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5
  },
  cardTitle: { color: '#64ffda', fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
  inputRow: { flexDirection: 'row', gap: 10 },
  input: {
    flex: 1,
    backgroundColor: '#0a192f',
    color: '#ccd6f6',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#233554'
  },
  addButton: { backgroundColor: '#64ffda', justifyContent: 'center', paddingHorizontal: 16, borderRadius: 8 },
  addButtonText: { color: '#0a192f', fontWeight: 'bold' },
  cancelBtn: { marginTop: 10, alignSelf: 'center' },
  cancelBtnText: { color: '#ff4d4d', fontSize: 13 },

  // Liste Stilleri
  listLabel: { color: '#8892b0', fontSize: 14, marginBottom: 12, marginLeft: 4, fontWeight: '600' },
  unvanCard: {
    backgroundColor: '#112240',
    padding: 16,
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRightWidth: 4,
    borderRightColor: '#64ffda'
  },
  unvanName: { color: '#ccd6f6', fontSize: 15, fontWeight: '500', flex: 1 },
  actionGroup: { flexDirection: 'row', gap: 8 },
  actionEdit: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 4, borderWidth: 1, borderColor: '#64ffda' },
  actionEditText: { color: '#64ffda', fontSize: 12 },
  actionDelete: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 4, borderWidth: 1, borderColor: '#ff4d4d' },
  actionDeleteText: { color: '#ff4d4d', fontSize: 12 },

  emptyText: { color: '#8892b0', textAlign: 'center', marginTop: 40 }
});

export default UnvanlarScreen;