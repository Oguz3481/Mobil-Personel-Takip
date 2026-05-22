import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Alert, ActivityIndicator, SafeAreaView, FlatList, KeyboardAvoidingView, Platform
} from 'react-native';
import api from '../services/api';

const BirimlerScreen = () => {
  const [birimler, setBirimler] = useState([]);
  const [yeniBirimAdi, setYeniBirimAdi] = useState('');
  const [loading, setLoading] = useState(true);
  const [duzenlemeModu, setDuzenlemeModu] = useState(false);
  const [guncellenecekId, setGuncellenecekId] = useState(null);

  useEffect(() => {
    birimleriGetir();
  }, []);

  const birimleriGetir = async () => {
    try {
      setLoading(true);
      const res = await api.get('/personel/birimler');
      setBirimler(res.data);
    } catch (error) {
      Alert.alert("Hata", "Birimler yüklenirken bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleKaydet = async () => {
    if (!yeniBirimAdi.trim()) {
      return Alert.alert("Uyarı", "Birim adı boş bırakılamaz!");
    }

    try {
      if (duzenlemeModu) {
        await api.put(`/personel/birimler/${guncellenecekId}`, { BirimAdi: yeniBirimAdi });
        Alert.alert("Başarılı", "Birim güncellendi.");
      } else {
        await api.post('/personel/birimler', { BirimAdi: yeniBirimAdi });
        Alert.alert("Başarılı", "Yeni birim eklendi.");
      }
      setYeniBirimAdi('');
      setDuzenlemeModu(false);
      setGuncellenecekId(null);
      birimleriGetir();
    } catch (error) {
      Alert.alert("Hata", "İşlem başarısız oldu.");
    }
  };

  const handleSil = (id) => {
    Alert.alert("Emin misiniz?", "Bu birimi silmek personellerin birim bilgisini etkileyebilir.", [
      { text: "Vazgeç", style: "cancel" },
      {
        text: "Sil", style: "destructive", onPress: async () => {
          try {
            await api.delete(`/personel/birimler/${id}`);
            birimleriGetir();
          } catch (err) { Alert.alert("Hata", "Silme işlemi başarısız."); }
        }
      }
    ]);
  };

  const handleDuzenleHazirlik = (birim) => {
    setDuzenlemeModu(true);
    setGuncellenecekId(birim.ID);
    setYeniBirimAdi(birim.BirimAdi);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View style={styles.container}>

          {/* GİRİŞ ALANI (Web'deki addCard) */}
          <View style={styles.addCard}>
            <Text style={styles.cardTitle}>
              {duzenlemeModu ? "📝 Birimi Düzenle" : "📂 Yeni Birim Ekle"}
            </Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Birim Adı (Örn: AR-GE)"
                placeholderTextColor="#8892b0"
                value={yeniBirimAdi}
                onChangeText={setYeniBirimAdi}
              />
              <TouchableOpacity style={styles.addButton} onPress={handleKaydet}>
                <Text style={styles.addButtonText}>{duzenlemeModu ? "GÜNCELLE" : "EKLE"}</Text>
              </TouchableOpacity>
              {duzenlemeModu && (
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => { setDuzenlemeModu(false); setYeniBirimAdi(''); }}
                >
                  <Text style={styles.cancelText}>X</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* LİSTELEME ALANI */}
          <View style={styles.listHeader}>
            <Text style={styles.listHeaderText}>Kayıtlı Birimler</Text>
            <Text style={styles.listCountText}>{birimler.length} Birim</Text>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color="#64ffda" style={{ marginTop: 20 }} />
          ) : (
            <FlatList
              data={birimler}
              keyExtractor={item => item.ID.toString()}
              contentContainerStyle={{ paddingBottom: 20 }}
              renderItem={({ item }) => (
                <View style={styles.birimRow}>
                  <View style={styles.birimInfo}>
                    <Text style={styles.birimIcon}>🏢</Text>
                    <Text style={styles.birimText}>{item.BirimAdi}</Text>
                  </View>
                  <View style={styles.actionGroup}>
                    <TouchableOpacity
                      onPress={() => handleDuzenleHazirlik(item)}
                      style={styles.editBtn}
                    >
                      <Text style={styles.editBtnText}>Düzenle</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleSil(item.ID)}
                      style={styles.deleteBtn}
                    >
                      <Text style={styles.deleteBtnText}>Sil</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
              ListEmptyComponent={<Text style={styles.emptyText}>Henüz birim eklenmemiş.</Text>}
            />
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0a192f' },
  container: { flex: 1, padding: 20 },

  // Form Stilleri
  addCard: {
    backgroundColor: '#112240',
    padding: 18,
    borderRadius: 12,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: '#233554'
  },
  cardTitle: { color: '#64ffda', fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
  inputContainer: { flexDirection: 'row', alignItems: 'center' },
  input: {
    flex: 1,
    backgroundColor: '#0a192f',
    color: '#ccd6f6',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#233554',
    marginRight: 10
  },
  addButton: { backgroundColor: '#64ffda', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8 },
  addButtonText: { color: '#0a192f', fontWeight: 'bold', fontSize: 13 },
  cancelButton: { marginLeft: 5, padding: 5 },
  cancelText: { color: '#ff4d4d', fontWeight: 'bold', fontSize: 18 },

  // Liste Stilleri
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15, alignItems: 'center' },
  listHeaderText: { color: '#ccd6f6', fontSize: 18, fontWeight: 'bold' },
  listCountText: { color: '#8892b0', fontSize: 14 },

  birimRow: {
    backgroundColor: '#112240',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderLeftWidth: 3,
    borderLeftColor: '#233554'
  },
  birimInfo: { flexDirection: 'row', alignItems: 'center' },
  birimIcon: { marginRight: 10, fontSize: 16 },
  birimText: { color: '#ccd6f6', fontSize: 15, fontWeight: '500' },

  actionGroup: { flexDirection: 'row', gap: 10 },
  editBtn: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 4, borderWidth: 1, borderColor: '#64ffda' },
  editBtnText: { color: '#64ffda', fontSize: 12 },
  deleteBtn: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 4, borderWidth: 1, borderColor: '#ff4d4d' },
  deleteBtnText: { color: '#ff4d4d', fontSize: 12 },

  emptyText: { color: '#8892b0', textAlign: 'center', marginTop: 30 }
});

export default BirimlerScreen;