import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  Alert, ActivityIndicator, SafeAreaView, KeyboardAvoidingView, Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

const ProfileScreen = ({ navigation }) => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Şifre güncelleme state'leri
  const [yeniSifre, setYeniSifre] = useState({ mevcutSifre: '', yeniSifre: '', yeniSifreTekrar: '' });
  const [sifreDegisiyor, setSifreDegisiyor] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      // Web'deki gibi profil endpoint'inden çekiyoruz
      const res = await api.get(`/auth/profile/${userId}`);
      setUserData(res.data);
    } catch (err) {
      console.error("Profil bilgileri yüklenemedi:", err);
      Alert.alert("Hata", "Bilgiler getirilemedi.");
    } finally {
      setLoading(false);
    }
  };

  const handleSifreGuncelle = async () => {
    if (!yeniSifre.mevcutSifre || !yeniSifre.yeniSifre || !yeniSifre.yeniSifreTekrar) {
      Alert.alert("Hata", "Lütfen tüm alanları doldurun.");
      return;
    }
    if (yeniSifre.yeniSifre !== yeniSifre.yeniSifreTekrar) {
      Alert.alert("Hata", "Yeni şifreler eşleşmiyor!");
      return;
    }
    if (yeniSifre.yeniSifre.length < 4) {
      Alert.alert("Hata", "Şifre en az 4 karakter olmalıdır.");
      return;
    }

    try {
      setSifreDegisiyor(true);
      const userId = await AsyncStorage.getItem('userId');
      await api.put(`/auth/change-password/${userId}`, {
        oldPassword: yeniSifre.mevcutSifre,
        newPassword: yeniSifre.yeniSifre
      });
      Alert.alert("Başarılı", "Şifreniz güncellendi.");
      setYeniSifre({ mevcutSifre: '', yeniSifre: '', yeniSifreTekrar: '' });
    } catch (err) {
      Alert.alert("Hata", err.response?.data?.message || "Şifre güncellenemedi.");
    } finally {
      setSifreDegisiyor(false);
    }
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
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={styles.backBtn}>← Geri</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Kişisel Bilgilerim</Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Profil Kartı */}
          <View style={styles.profileCard}>
            <View style={styles.avatarContainer}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>
                  {userData?.KullaniciAdi?.charAt(0).toUpperCase()}
                </Text>
              </View>
              <Text style={styles.userName}>{userData?.KullaniciAdi}</Text>
              <View style={styles.roleBadge}>
                <Text style={styles.roleBadgeText}>{userData?.Rol?.toUpperCase()}</Text>
              </View>
            </View>

            <View style={styles.infoGrid}>
              <View style={styles.infoBox}>
                <Text style={styles.label}>TC Kimlik No</Text>
                <Text style={styles.value}>{userData?.TcNo || 'Belirtilmemiş'}</Text>
              </View>
              <View style={styles.infoBox}>
                <Text style={styles.label}>Ad Soyad</Text>
                <Text style={styles.value}>{userData?.Ad} {userData?.Soyad}</Text>
              </View>
              <View style={styles.infoBox}>
                <Text style={styles.label}>Maaş</Text>
                <Text style={[styles.value, { color: '#64ffda' }]}>
                  {userData?.Maas?.toLocaleString('tr-TR')} ₺
                </Text>
              </View>
              <View style={styles.infoBox}>
                <Text style={styles.label}>E-Posta</Text>
                <Text style={styles.value}>{userData?.Email || 'Belirtilmemiş'}</Text>
              </View>
            </View>
          </View>

          {/* Şifre Değiştirme Formu */}
          <View style={styles.passwordCard}>
            <Text style={styles.cardTitle}>🔑 Şifre Değiştir</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Mevcut Şifre</Text>
              <TextInput
                style={styles.input}
                secureTextEntry
                placeholder="••••••"
                placeholderTextColor="#8892b0"
                value={yeniSifre.mevcutSifre}
                onChangeText={(t) => setYeniSifre({ ...yeniSifre, mevcutSifre: t })}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Yeni Şifre</Text>
              <TextInput
                style={styles.input}
                secureTextEntry
                placeholder="••••••"
                placeholderTextColor="#8892b0"
                value={yeniSifre.yeniSifre}
                onChangeText={(t) => setYeniSifre({ ...yeniSifre, yeniSifre: t })}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Yeni Şifre (Tekrar)</Text>
              <TextInput
                style={styles.input}
                secureTextEntry
                placeholder="••••••"
                placeholderTextColor="#8892b0"
                value={yeniSifre.yeniSifreTekrar}
                onChangeText={(t) => setYeniSifre({ ...yeniSifre, yeniSifreTekrar: t })}
              />
            </View>

            <TouchableOpacity
              style={[styles.updateBtn, sifreDegisiyor && { opacity: 0.5 }]}
              onPress={handleSifreGuncelle}
              disabled={sifreDegisiyor}
            >
              <Text style={styles.updateBtnText}>
                {sifreDegisiyor ? "Güncelleniyor..." : "Şifreyi Güncelle"}
              </Text>
            </TouchableOpacity>
          </View>
          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0a192f' },
  container: { flex: 1, padding: 20 },
  loadingContainer: { flex: 1, backgroundColor: '#0a192f', justifyContent: 'center', alignItems: 'center' },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  backBtn: { color: '#64ffda', fontSize: 16, fontWeight: '500' },
  headerTitle: { color: '#ccd6f6', fontSize: 18, fontWeight: 'bold' },

  profileCard: { backgroundColor: '#112240', borderRadius: 12, padding: 20, borderWidth: 1, borderColor: '#233554' },
  avatarContainer: { alignItems: 'center', marginBottom: 25 },
  avatarCircle: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#64ffda', justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 28, fontWeight: 'bold', color: '#0a192f' },
  userName: { color: '#ccd6f6', fontSize: 20, fontWeight: 'bold', marginTop: 10 },
  roleBadge: { backgroundColor: 'rgba(100, 255, 218, 0.1)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, marginTop: 5 },
  roleBadgeText: { color: '#64ffda', fontSize: 12, fontWeight: 'bold' },

  infoGrid: { gap: 15 },
  infoBox: { borderBottomWidth: 1, borderBottomColor: '#233554', paddingBottom: 8 },
  label: { color: '#8892b0', fontSize: 12, marginBottom: 4 },
  value: { color: '#ccd6f6', fontSize: 15 },

  passwordCard: { backgroundColor: '#112240', borderRadius: 12, padding: 20, marginTop: 25, borderWidth: 1, borderColor: '#233554' },
  cardTitle: { color: '#64ffda', fontSize: 16, fontWeight: 'bold', marginBottom: 20 },
  inputGroup: { marginBottom: 15 },
  inputLabel: { color: '#8892b0', fontSize: 13, marginBottom: 6 },
  input: { backgroundColor: '#0a192f', color: '#ccd6f6', padding: 12, borderRadius: 6, borderWidth: 1, borderColor: '#233554' },
  updateBtn: { backgroundColor: '#64ffda', padding: 15, borderRadius: 6, alignItems: 'center', marginTop: 10 },
  updateBtnText: { color: '#0a192f', fontWeight: 'bold', fontSize: 15 }
});

export default ProfileScreen;