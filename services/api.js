// services/api.js (Mobil sürüm için)
import axios from 'axios';

const api = axios.create({
  // Kendi bilgisayarının IP adresini ve backend portunu yazdık
  baseURL: 'http://192.168.1.134:5000/api',
});

export default api;