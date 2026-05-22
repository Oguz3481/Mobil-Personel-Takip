import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  SafeAreaView, ActivityIndicator, Alert, Modal, TextInput, ScrollView
} from 'react-native';
import api from '../services/api';

const UserManagementScreen = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal ve Form State'leri
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState(null); // Düzenleme modunda mı?
  const [formData, setFormData] = useState({
    KullaniciAdi: '',
    Sifre: '',
    Rol: 'Personel',
    PersonelId: '',
    Maas: ''
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/auth/users');
      setUsers(res.data);
    } catch (err) {
      Alert.alert("Hata", "Kullanıcı listesi alınamadı.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.KullaniciAdi || !formData.Sifre) {
      Alert.alert("Uyarı", "Kullanıcı adı ve şifre zorunludur.");
      return;
    }

    try {
      if (editingUser) {
        // GÜNCELLEME
        await api.put('/auth/update-user', {
          ID: editingUser.ID,
          ...formData,
          Maas: parseFloat(formData.Maas) || 0
        });
        Alert.alert("Başarılı", "Kullanıcı güncellendi.");
      } else {
        // YENİ EKLEME
        await api.post('/auth/register', {
          ...formData,
          PersonelId: formData.PersonelId ? parseInt(formData.PersonelId) : null
        });
        Alert.alert("Başarılı", "Yeni kullanıcı oluşturuldu.");
      }
      setModalVisible(false);
      resetForm();
      fetchUsers();
    } catch (err) {
      Alert.alert("Hata", "İşlem başarısız oldu.");
    }
  };

  const handleDelete = (id, name) => {
    Alert.alert(
      "Kullanıcıyı Sil",
      `${name} isimli kullanıcıyı silmek istediğinize emin misiniz?`,
      [
        { text: "Vazgeç", style: "cancel" },
        {
          text: "Sil",
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/auth/delete-user/${id}`);
              fetchUsers();
            } catch (err) {
              Alert.alert("Hata", "Silme işlemi başarısız.");
            }
          }
        }
      ]
    );
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setFormData({
      KullaniciAdi: user.KullaniciAdi,
      Sifre: user.Sifre || '',
      Rol: user.Rol,
      PersonelId: user.PersonelId ? user.PersonelId.toString() : '',
      Maas: user.Maas ? user.Maas.toString() : ''
    });
    setModalVisible(true);
  };

  const resetForm = () => {
    setEditingUser(null);
    setFormData({ KullaniciAdi: '', Sifre: '', Rol: 'Personel', PersonelId: '', Maas: '' });
  };

  const renderUserItem = ({ item }) => (
    <View style={styles.userCard}>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.KullaniciAdi}</Text>
        <View style={styles.roleBadge(item.Rol)}>
          <Text style={styles.roleText(item.Rol)}>{item.Rol}</Text>
        </View>
        <Text style={styles.userSubText}>ID: {item.PersonelId || 'Sistem'}</Text>
      </View>
      <View style={styles.actionGroup}>
        <TouchableOpacity onPress={() => openEditModal(item)} style={styles.editBtn}>
          <Text style={styles.editBtnText}>Düzenle</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleDelete(item.ID, item.KullaniciAdi)} style={styles.deleteBtn}>
          <Text style={styles.deleteBtnText}>Sil</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>🔑 Kullanıcı Yönetimi</Text>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => { resetForm(); setModalVisible(true); }}
          >
            <Text style={styles.addBtnText}>+ Ekle</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#64ffda" />
        ) : (
          <FlatList
            data={users}
            keyExtractor={(item) => item.ID.toString()}
            renderItem={renderUserItem}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}

        {/* EKLEME / DÜZENLEME MODAL */}
        <Modal visible={modalVisible} animationType="slide" transparent={true}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>{editingUser ? 'Kullanıcı Düzenle' : 'Yeni Kullanıcı'}</Text>
              <ScrollView>
                <TextInput
                  placeholder="Kullanıcı Adı"
                  placeholderTextColor="#8892b0"
                  style={styles.input}
                  value={formData.KullaniciAdi}
                  onChangeText={(txt) => setFormData({ ...formData, KullaniciAdi: txt })}
                />
                <TextInput
                  placeholder="Şifre"
                  placeholderTextColor="#8892b0"
                  secureTextEntry
                  style={styles.input}
                  value={formData.Sifre}
                  onChangeText={(txt) => setFormData({ ...formData, Sifre: txt })}
                />
                <TextInput
                  placeholder="Rol (Admin/Personel)"
                  placeholderTextColor="#8892b0"
                  style={styles.input}
                  value={formData.Rol}
                  onChangeText={(txt) => setFormData({ ...formData, Rol: txt })}
                />
                <TextInput
                  placeholder="Personel ID (Opsiyonel)"
                  placeholderTextColor="#8892b0"
                  keyboardType="numeric"
                  style={styles.input}
                  value={formData.PersonelId}
                  onChangeText={(txt) => setFormData({ ...formData, PersonelId: txt })}
                />
                <TextInput
                  placeholder="Maaş"
                  placeholderTextColor="#8892b0"
                  keyboardType="numeric"
                  style={styles.input}
                  value={formData.Maas}
                  onChangeText={(txt) => setFormData({ ...formData, Maas: txt })}
                />
              </ScrollView>

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.cancelBtnText}>İptal</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                  <Text style={styles.saveBtnText}>Kaydet</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0a192f' },
  container: { flex: 1, padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { color: '#64ffda', fontSize: 20, fontWeight: 'bold' },
  addBtn: { backgroundColor: '#64ffda', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 8 },
  addBtnText: { color: '#0a192f', fontWeight: 'bold' },

  userCard: {
    backgroundColor: '#112240',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#233554'
  },
  userName: { color: '#ccd6f6', fontSize: 16, fontWeight: 'bold', marginBottom: 5 },
  userSubText: { color: '#8892b0', fontSize: 12, marginTop: 5 },
  roleBadge: (role) => ({
    backgroundColor: role === 'Admin' ? 'rgba(100, 255, 218, 0.1)' : 'rgba(136, 146, 176, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start'
  }),
  roleText: (role) => ({
    color: role === 'Admin' ? '#64ffda' : '#8892b0',
    fontSize: 10,
    fontWeight: 'bold'
  }),
  actionGroup: { justifyContent: 'center', gap: 8 },
  editBtn: { borderWidth: 1, borderColor: '#64ffda', padding: 6, borderRadius: 4, alignItems: 'center' },
  editBtnText: { color: '#64ffda', fontSize: 12 },
  deleteBtn: { borderWidth: 1, borderColor: '#ff4d4d', padding: 6, borderRadius: 4, alignItems: 'center' },
  deleteBtnText: { color: '#ff4d4d', fontSize: 12 },

  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#112240', borderRadius: 15, padding: 20, borderWidth: 1, borderColor: '#64ffda' },
  modalTitle: { color: '#64ffda', fontSize: 18, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: {
    backgroundColor: '#0a192f',
    color: '#e6f1ff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#233554'
  },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 20 },
  cancelBtn: { padding: 12 },
  cancelBtnText: { color: '#8892b0' },
  saveBtn: { backgroundColor: '#64ffda', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 8 },
  saveBtnText: { color: '#0a192f', fontWeight: 'bold' }
});

export default UserManagementScreen;