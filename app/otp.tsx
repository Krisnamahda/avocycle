import React, { useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Modal,
  Image,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { verifyOtp, resendOtp } from "../auth";

function BlankContent() {
  const [otp, setOtp] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string; role?: string }>();
  const email = params.email || "";
  const role = params.role || "petani"; // default petani kalau tidak dikirim

  const handleVerify = async () => {
    if (!otp) {
      Alert.alert("Error", "OTP tidak boleh kosong");
      return;
    }

    if (!email) {
      Alert.alert("Error", "Email tidak ditemukan. Silakan register ulang.");
      return;
    }

    try {
      console.log("Mengirim verify OTP:", { email, otp });
      const res = await verifyOtp(String(email), otp);
      console.log("Verify OTP response:", res);

      const apiData = res;
      const token = apiData.token || apiData.data?.token;
      const user = apiData.user || apiData.data?.user;
      const message =
        apiData.message || apiData.data?.message || "OTP verified successfully";

      console.log("Parsed token from OTP:", token);
      console.log("Parsed user from OTP:", user);

      setShowSuccess(true);

      setTimeout(() => {
        setShowSuccess(false);
        Alert.alert("Berhasil", message, [
          {
            text: "OK",
            onPress: () =>
              router.replace(role === "pembeli" ? "/pembeli-login" : "/login"),
          },
        ]);
      }, 1000);
    } catch (error: any) {
      console.log("Verify OTP error:", error.response || error.message);
      const backendMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        (typeof error?.response?.data === "string"
          ? error.response.data
          : null);

      Alert.alert("Error", backendMessage || "OTP salah atau sudah kadaluarsa");
    }
  };

  const handleResend = async () => {
    if (!email) {
      Alert.alert("Error", "Email tidak ditemukan. Silakan register ulang.");
      return;
    }

    try {
      console.log("Mengirim request resend OTP:", { email });
      const res = await resendOtp(String(email));
      console.log("Resend OTP response:", res);

      const message =
        res?.message ||
        res?.data?.message ||
        "OTP baru telah dikirim ke email kamu";

      Alert.alert("Berhasil", message);
    } catch (error: any) {
      console.log("Resend OTP error:", error.response || error.message);
      const backendMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        (typeof error?.response?.data === "string"
          ? error.response.data
          : null);

      Alert.alert("Error", backendMessage || "Gagal mengirim ulang OTP");
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 20 }}>
      {/* Judul */}
      <Text style={{ fontSize: 20, fontWeight: "bold", marginBottom: 10 }}>
        Masukkan Kode OTP
      </Text>

      <Text style={{ color: "#666", marginBottom: 30, textAlign: "center" }}>
        Masukkan 6 digit kode OTP yang dikirim
      </Text>

      {/* Input OTP */}
      <TextInput
        style={{
          width: "100%",
          height: 50,
          borderWidth: 1,
          borderColor: "#7DAB00",
          borderRadius: 10,
          paddingHorizontal: 15,
          fontSize: 18,
          textAlign: "center",
          marginBottom: 20,
        }}
        placeholder="xxxxxx"
        keyboardType="number-pad"
        maxLength={6}
        value={otp}
        onChangeText={setOtp}
      />

      {/* Tombol Verifikasi */}
      <TouchableOpacity
        style={{
          backgroundColor: "#7DAB00",
          paddingVertical: 12,
          paddingHorizontal: 40,
          borderRadius: 10,
          width: "100%",
          alignItems: "center",
        }}
        onPress={handleVerify}
      >
        <Text style={{ color: "#FFF", fontSize: 16, fontWeight: "bold" }}>
          Verifikasi
        </Text>
      </TouchableOpacity>

      {/* Kirim Ulang */}
      <TouchableOpacity style={{ marginTop: 20 }} onPress={handleResend}>
        <Text style={{ color: "#7DAB00" }}>Kirim Ulang OTP</Text>
      </TouchableOpacity>

      {/* ===== Popup Sukses ===== */}
      <Modal visible={showSuccess} transparent animationType="fade">
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.4)",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <View
            style={{
              backgroundColor: "#FFF",
              borderRadius: 12,
              padding: 25,
              alignItems: "center",
              width: 220,
            }}
          >
            <Image
              source={{
                uri: "https://img.icons8.com/?size=100&id=36872&format=png&color=7DAB00",
              }}
              style={{ width: 50, height: 50, marginBottom: 12 }}
            />
            <Text
              style={{
                fontSize: 13,
                color: "#555",
                marginTop: 4,
                textAlign: "center",
                fontWeight: "bold",
              }}
            >
              OTP verified successfully
            </Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export default function BlankScreen() {
  return <BlankContent />;
}
