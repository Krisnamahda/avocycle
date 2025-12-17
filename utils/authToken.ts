// utils/authToken.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Cari token di beberapa kemungkinan key AsyncStorage.
 * Sesuaikan daftar key di bawah dengan yang dipakai file login-mu.
 */
export async function getAuthToken(): Promise<string | null> {
  const possibleKeys = ["authToken", "token", "userToken"];

  for (const key of possibleKeys) {
    const val = await AsyncStorage.getItem(key);
    if (val) {
      console.log("[getAuthToken] found token in key:", key);
      return val;
    }
  }

  console.log("[getAuthToken] no token found in", possibleKeys);
  return null;
}
