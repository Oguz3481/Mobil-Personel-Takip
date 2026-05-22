import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Alert, ActivityIndicator, SafeAreaView, FlatList, KeyboardAvoidingView, Platform
} from 'react-native';
import api from '../services/api';

const PersonelListesiScreen = ({ navigation }) => {
  const [personeller, setPersoneller] = useState([]);
  const [birimler, setBirimler] = useState([]);
  const [unvanlar, setUnvanlar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [aramaMetni, setAramaMetni] = useState('');

  // Form State (Düzenleme ve Kayıt için)
  const [duzenlemeModu, setDuzenlemeModu] = useState(false);
  const [guncellenecekId, setGuncellenecekId] = useState(null);
  const [yeniPersonel, setYeniPersonel] = useState({
    Ad: '', Soyad: '', TC: '', Telefon: '', Eposta: '', BirimID: '', UnvanID: ''
  });

  useEffect(() => {
    verileriGetir();
  }, []);

  const verileriGetir = async () => {
    try {
      setLoading(true);
      const [pRes, bRes, uRes] = await Promise.all([
        api.get('/personel'),
        api.get('/personel/birimler'),
        api.get('/personel/unvanlar')
      ]);
      setPersoneller(pRes.data);
      setBirimler(bRes.data);
      setUnvanlar(uRes.data);
    } catch (error) {
      Alert.alert("Hata", "Veriler yüklenirken bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleKaydet = async () => {
    // Web'deki validasyonların aynısı
    if (!yeniPersonel.Ad || !yeniPersonel.Soyad) return Alert.alert("Hata", "Ad ve Soyad boş geçilemez!");
    if (yeniPersonel.TC && yeniPersonel.TC.length !== 11) return Alert.alert("Hata", "TC No 11 hane olmalıdır!");

    try {
      if (duzenlemeModu) {
        await api.put(`/personel/${guncellenecekId}`, yeniPersonel);
        Alert.alert("Başarılı", "Personel güncellendi.");
      } else {
        await api.post('/personel', yeniPersonel);
        Alert.alert("Başarılı", "Personel başarıyla eklendi.");
      }
      formuTemizle();
      verileriGetir();
    } catch (error) {
      Alert.alert("İşlem Başarısız", "Sunucu hatası oluştu.");
    }
  };

  const handleSil = (id) => {
    Alert.alert("Emin misiniz?", "Bu personel kaydı silinecek.", [
      { text: "Vazgeç", style: "cancel" },
      {
        text: "Sil", style: "destructive", onPress: async () => {
          try {
            await api.delete(`/personel/${id}`);
            verileriGetir();
          } catch (err) { Alert.alert("Hata", "Silme işlemi başarısız."); }
        }
      }
    ]);
  };

  const handleDuzenleHazirlik = (p) => {
    setDuzenlemeModu(true);
    setGuncellenecekId(p.Id);
    setYeniPersonel({
      Ad: p.Ad, Soyad: p.Soyad, TC: p.TcNo || '',
      Telefon: p.Telefon || '', Eposta: p.Email || '',
      BirimID: p.BirimId || '', UnvanID: p.UnvanId || ''
    });
  };

  const formuTemizle = () => {
    setYeniPersonel({ Ad: '', Soyad: '', TC: '', Telefon: '', Eposta: '', BirimID: '', UnvanID: '' });
    setDuzenlemeModu(false);
    setGuncellenecekId(null);
  };

  const filtrelenenPersoneller = personeller.filter(p => {
    const arama = aramaMetni.toLowerCase();
    return p.Ad?.toLowerCase().includes(arama) || p.Soyad?.toLowerCase().includes(arama) || p.TcNo?.includes(arama);
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <View style={styles.container}>

          {/* ÜST FORM ALANI */}
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>{duzenlemeModu ? "📝 Personel Düzenle" : "➕ Yeni Personel"}</Text>
            <View style={styles.inputRow}>
              <TextInput style={[styles.input, { flex: 1, marginRight: 8 }]} placeholder="Ad" placeholderTextColor="#8892b0" value={yeniPersonel.Ad} onChangeText={t => setYeniPersonel({ ...yeniPersonel, Ad: t })} />
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="Soyad" placeholderTextColor="#8892b0" value={yeniPersonel.Soyad} onChangeText={t => setYeniPersonel({ ...yeniPersonel, Soyad: t })} />
            </View>
            <TextInput style={styles.input} placeholder="TC Kimlik No" maxLength={11} keyboardType="numeric" placeholderTextColor="#8892b0" value={yeniPersonel.TC} onChangeText={t => setYeniPersonel({ ...yeniPersonel, TC: t.replace(/\D/g, '') })} />

            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.saveButton} onPress={handleKaydet}>
                <Text style={styles.saveButtonText}>{duzenlemeModu ? "GÜNCELLE" : "KAYDET"}</Text>
              </TouchableOpacity>
              {duzenlemeModu && (
                <TouchableOpacity style={styles.cancelButton} onPress={formuTemizle}>
                  <Text style={styles.cancelButtonText}>İPTAL</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* ARAMA VE LİSTE */}
          <TextInput
            style={styles.searchBar}
            placeholder="İsim veya TC ile ara..."
            placeholderTextColor="#8892b0"
            value={aramaMetni}
            onChangeText={setAramaMetni}
          />

          {loading ? (
            <ActivityIndicator size="large" color="#64ffda" />
          ) : (
            <FlatList
              data={filtrelenenPersoneller}
              keyExtractor={item => item.Id.toString()}
              renderItem={({ item }) => (
                <View style={styles.userCard}>
                  <View style={styles.cardInfo}>
                    <Text style={styles.userName}>{item.Ad} {item.Soyad}</Text>
                    <Text style={styles.userDetail}>TC: {item.TcNo || 'Belirtilmedi'}</Text>
                    <Text style={styles.userDept}>{item.BirimAdi} - {item.UnvanAdi}</Text>
                  </View>
                  <View style={styles.cardActions}>
                    <TouchableOpacity onPress={() => handleDuzenleHazirlik(item)} style={styles.actionBtn}>
                      <Text style={{ color: '#64ffda' }}>Düzenle</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleSil(item.Id)} style={styles.actionBtn}>
                      <Text style={{ color: '#ff4d4d' }}>Sil</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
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
  formCard: { backgroundColor: '#112240', padding: 16, borderRadius: 12, marginBottom: 20, borderBottomWidth: 3, borderBottomColor: '#64ffda' },
  formTitle: { color: '#64ffda', fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  inputRow: { flexDirection: 'row', marginBottom: 8 },
  input: { backgroundColor: '#0a192f', color: '#ccd6f6', padding: 12, borderRadius: 8, marginBottom: 12, borderWidth: 1, borderColor: '#233554' },
  buttonRow: { flexDirection: 'row', gap: 10 },
  saveButton: { backgroundColor: '#64ffda', padding: 14, borderRadius: 8, flex: 1, alignItems: 'center' },
  saveButtonText: { color: '#0a192f', fontWeight: 'bold' },
  cancelButton: { padding: 14, borderRadius: 8, borderWidth: 1, borderColor: '#8892b0' },
  cancelButtonText: { color: '#8892b0' },
  searchBar: { backgroundColor: '#112240', color: '#ccd6f6', padding: 14, borderRadius: 10, marginBottom: 16, borderWidth: 1, borderColor: '#233554' },
  userCard: { backgroundColor: '#112240', padding: 16, borderRadius: 12, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  userName: { color: '#ccd6f6', fontSize: 16, fontWeight: 'bold' },
  userDetail: { color: '#8892b0', fontSize: 12, marginTop: 4 },
  userDept: { color: '#64ffda', fontSize: 12, marginTop: 2 },
  cardActions: { alignItems: 'flex-end', gap: 12 },
  actionBtn: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: 4, backgroundColor: 'rgba(10, 25, 47, 0.5)' }
});

export default PersonelListesiScreen;