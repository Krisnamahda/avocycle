// avocycle/api.ts
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ⬇️ base URL backend
export const BASE_URL = 'http://103.197.188.142:8090';

// ⬇️ axios instance utama
const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

// ⬇️ interceptor: otomatis kirim token kalau ada
api.interceptors.request.use(
  async (config) => {
    try {
      const token =
        (await AsyncStorage.getItem('token')) ||
        (await AsyncStorage.getItem('authToken'));

      if (token) {
        if (!config.headers) config.headers = {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      console.log('Gagal ambil token dari AsyncStorage:', e);
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ============= FUNGSI-FUNGSI KHUSUS PEMBELI =============

// daftar kebun yang bisa dibeli
export const getKebunPembeli = () => api.get('/pembeli/kebun');

// list tanaman per kebun (kalau mau dipakai)
export const getTanamanPerKebun = (kebunId: string | number) =>
  api.get(`/pembeli/kebun/${kebunId}/tanaman`);

// detail tanaman
export const getTanamanDetail = (tanamanId: string | number) =>
  api.get(`/pembeli/tanaman/${tanamanId}`);

// keranjang
export const getCart = () => api.get('/pembeli/cart');

export const addToCart = (payload: { tanaman_id: string | number }) =>
  api.post('/pembeli/cart', payload);

// SESUAIKAN payload dengan BE kamu (tanaman_ids / cart_ids, dll)
export const deleteCartItem = (payload: any) =>
  api.delete('/pembeli/cart', { data: payload });

// ⬇️ default export
export default api;
