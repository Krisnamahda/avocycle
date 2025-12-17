// app/scan.tsx
import { useRouter, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { detectDisease } from "../disease";

const { width } = Dimensions.get("window");

function ScanScreenContent() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams();

  // ambil tanamanId dari params (misal dikirim dari detail tanaman)
  // kalau belum ada, sementara default 1
  const tanamanId = (params.tanamanId && Number(params.tanamanId)) || 1;

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // pilih / ambil foto daun
  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Izin kamera dibutuhkan",
        "Aktifkan izin kamera untuk bisa mengambil foto daun."
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      // kalau mau hilangin warning bisa ganti:
      // mediaTypes: [ImagePicker.MediaType.image],
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleDeteksi = async () => {
    if (!imageUri) {
      Alert.alert(
        "Belum ada foto",
        "Silakan ambil foto daun terlebih dahulu."
      );
      return;
    }

    try {
      setLoading(true);

      console.log("Mulai detectDisease, tanamanId:", tanamanId);
      const result = await detectDisease(imageUri, tanamanId, true);
      console.log("Hasil detectDisease:", result);

      // Kirim hasil ke halaman hasil_deteksi
      router.push({
        pathname: "/hasil_deteksi",
        params: {
          tanamanId: String(tanamanId),
          imageUri,
          status: result.status,
          nama_penyakit: result.nama_penyakit,
          saran_perawatan: result.saran_perawatan,
          catatan: result.catatan ?? "",
          gejala_terdeteksi: JSON.stringify(result.gejala_terdeteksi || []),
          saved_log_penyakit_id: result.saved_log_penyakit_id ?? "",
        },
      });
    } catch (error: any) {
      console.error("Error detectDisease:", error);
      Alert.alert(
        "Gagal mendeteksi",
        error?.response?.data?.error ||
          "Terjadi kesalahan saat deteksi penyakit."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#FFFFFF",
      }}
    >
      {/* Top Bar */}
      <View
        style={{
          backgroundColor: "#7DAB00",
          paddingHorizontal: 15,
          paddingTop: 40,
          paddingBottom: 10,
          justifyContent: "flex-end",
        }}
      >
        <Text
          style={{
            color: "#FFF",
            fontSize: 22,
            fontWeight: "bold",
          }}
        >
          Deteksi
        </Text>
      </View>

      <ScrollView
        style={{
          flex: 1,
          backgroundColor: "#F2F2F2",
          paddingHorizontal: 20,
          paddingTop: 25,
        }}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Gambar daun */}
        <TouchableOpacity onPress={handlePickImage}>
          {imageUri ? (
            <Image
              source={{ uri: imageUri }}
              resizeMode="cover"
              style={{
                width: "100%",
                height: 300,
                borderRadius: 8,
                marginTop: 10,
              }}
            />
          ) : (
            <View
              style={{
                width: "100%",
                height: 300,
                borderRadius: 8,
                marginTop: 10,
                backgroundColor: "#E0E0E0",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  color: "#777",
                  textAlign: "center",
                  paddingHorizontal: 20,
                }}
              >
                Belum ada foto daun.{"\n"}Tap di sini untuk
                mengambil foto daun alpukat.
              </Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Info tanaman ID */}
        <View style={{ marginTop: 16 }}>
          <Text
            style={{
              fontSize: 14,
              color: "#555",
            }}
          >
            Tanaman ID:{" "}
            <Text
              style={{
                fontWeight: "bold",
                color: "#7DAB00",
              }}
            >
              {tanamanId}
            </Text>
          </Text>
        </View>

        {/* Tombol Deteksi */}
        <TouchableOpacity
          onPress={handleDeteksi}
          disabled={loading}
          style={{
            backgroundColor: "#7DAB00",
            paddingVertical: 14,
            borderRadius: 10,
            marginTop: 20,
            alignItems: "center",
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text
              style={{
                color: "#FFF",
                fontWeight: "bold",
                fontSize: 16,
              }}
            >
              Deteksi Penyakit
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

export default function ScanScreen() {
  return (
    <SafeAreaProvider>
      <ScanScreenContent />
    </SafeAreaProvider>
  );
}
