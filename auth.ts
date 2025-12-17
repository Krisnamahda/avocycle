// auth.ts
import api from './api';

// ===================== PETANI =====================

// LOGIN PETANI
export const loginUser = async (email: string, password: string) => {
  console.log('Mengirim request login ke:', `${api.defaults.baseURL}/petani/login`);
  console.log('Data dikirim:', { email, password });

  const response = await api.post('/petani/login', { email, password });
  console.log('Response loginUser:', response.data);

  return response.data;
};

// REGISTER PETANI
export const registerPetani = async (payload: {
  name: string;
  email: string;
  password: string;
  phone_number: string;
}) => {
  console.log('Mengirim request register ke:', `${api.defaults.baseURL}/petani/register`);
  console.log('Data dikirim:', payload);

  const response = await api.post('/petani/register', payload);
  console.log('Response registerPetani:', response.data);
  return response.data;
};

// ===================== PEMBELI =====================

// LOGIN PEMBELI
export const loginPembeli = async (email: string, password: string) => {
  console.log('Mengirim request login ke:', `${api.defaults.baseURL}/pembeli/login`);
  console.log('Data dikirim (pembeli):', { email, password });

  const response = await api.post('/pembeli/login', { email, password });
  console.log('Response loginPembeli:', response.data);

  return response.data;
};

// REGISTER PEMBELI
export const registerPembeli = async (payload: {
  name: string;
  email: string;
  password: string;
  phone_number: string;
}) => {
  console.log('Mengirim request register ke:', `${api.defaults.baseURL}/pembeli/register`);
  console.log('Data dikirim (pembeli):', payload);

  const response = await api.post('/pembeli/register', payload);
  console.log('Response registerPembeli:', response.data);
  return response.data;
};

// ===================== OTP (COMMON) =====================

// VERIFIKASI OTP
export const verifyOtp = async (email: string, otp: string) => {
  console.log('Mengirim verify OTP:', { email, otp });

  const response = await api.post('/auth/verify-otp', { email, otp });
  console.log('Response verifyOtp:', response.data);
  return response.data;
};

// RESEND OTP
export const resendOtp = async (email: string) => {
  console.log('Mengirim request resend OTP:', { email });

  const response = await api.post('/auth/resend-otp', { email });
  console.log('Response resendOtp:', response.data);
  return response.data;
};
