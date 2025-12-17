 import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="login"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="register"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="role"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="management"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="detail"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="profile"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="home"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="history"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="otp"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="profile_buyer"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="home_buyer"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="keranjang_buyer"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="detail_buyer"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="hasil_deteksi"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="hasil_deteksi_sementara"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="scan"
        options={{ headerShown: false }}
      />
    </Stack>
  );
}