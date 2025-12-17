import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

function BlankContent() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [showSuccess, setShowSuccess] = useState(false);

  const handleSave = () => {
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  // Data saran treatment dalam paragraf
  const treatmentParagraphs = [
    "Minggu 1: Semprot fungisida ringan.",
    "Minggu 2: Periksa daun dan cabang untuk memastikan penyakit tidak menyebar.",
    "Minggu 3: Semprot fungisida sesuai dosis yang dianjurkan.",
    "Minggu 4: Evaluasi hasil treatment dan catat perkembangan tanaman."
  ];

  return (
    <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      {/* Top Bar */}
      <View style={{ backgroundColor: "#7DAB00", paddingHorizontal: 15, paddingTop: 40, paddingBottom: 10, justifyContent: "flex-end" }}>
        <Text style={{ color: "#FFF", fontSize: 22, fontWeight: "bold" }}>Hasil Deteksi</Text>
      </View>

      <ScrollView style={{ flex: 1, backgroundColor: "#F2F2F2", paddingHorizontal: 20, paddingTop: 25 }} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Plant Info */}
        <Text style={{ fontSize: 16, fontWeight: "bold", color: "#7DAB00", textAlign: "center" }}></Text>
        <Image 
          source={{ uri: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/NHYhiF9baz/zab148s1_expires_30_days.png" }}
          resizeMode="cover"
          style={{ width: "100%", height: 150, borderRadius: 8, marginTop: 10 }}
        />

        {/* Hasil Deteksi */}
        <View style={styles.infoCard}>
          <Text style={{ textAlign: "center", fontSize: 16, fontWeight: "bold", color: "#333", marginBottom: 10 }}>
            Hasil Deteksi
          </Text>
          <View>
            <View style={{ flexDirection: "row", marginBottom: 8 }}>
              <Text style={{ fontSize: 14, color: "#000", width: 120 }}>Penyakit</Text>
              <Text style={{ fontSize: 14, color: "#000" }}>: Antraknosa</Text>
            </View>
            <View style={{ flexDirection: "row", marginBottom: 8 }}>
              <Text style={{ fontSize: 14, color: "#000", width: 120 }}>Tingkat</Text>
              <Text style={{ fontSize: 14, color: "#000" }}>: Sedang</Text>
            </View>
            <View style={{ flexDirection: "row", marginBottom: 8 }}>
              <Text style={{ fontSize: 14, color: "#000", width: 120 }}>Tanggal Deteksi</Text>
              <Text style={{ fontSize: 14, color: "#000" }}>: 11 Juni 2025</Text>
            </View>
          </View>
        </View>

        {/* Saran Treatment */}
        <View style={styles.infoCard}>
          <Text style={{ textAlign: "center", fontSize: 16, fontWeight: "bold", color: "#333", marginBottom: 10 }}>
            Saran Treatment
          </Text>
          {treatmentParagraphs.map((text, i) => (
            <Text key={i} style={{ fontSize: 14, color: "#333", marginBottom: 8, lineHeight: 20 }}>
              {text}
            </Text>
          ))}
        </View>

        {/* Medical History */}
        <View style={styles.infoCard}>
          <Text style={{ textAlign: "center", fontSize: 16, fontWeight: "bold", color: "#333", marginBottom: 15 }}>
            Medical History
          </Text>
          <View style={{ flexDirection: "row", backgroundColor: "#7DAB00", paddingVertical: 8, borderTopLeftRadius: 8, borderTopRightRadius: 8 }}>
            <Text style={{ flex: 1, color: "#FFF", fontWeight: "bold", textAlign: "center" }}>Date</Text>
            <Text style={{ flex: 1, color: "#FFF", fontWeight: "bold", textAlign: "center" }}>Disease</Text>
            <Text style={{ flex: 1, color: "#FFF", fontWeight: "bold", textAlign: "center" }}>Status</Text>
          </View>
          {[{ date: "12 Sep 2025", disease: "Leaf Spot", status: "Recovered" },
            { date: "28 Jun 2025", disease: "Leaf Spot", status: "Recovered" },
            { date: "10 Mei 2025", disease: "Root Rot", status: "Ongoing" }
          ].map((item, i) => (
            <View key={i} style={{ flexDirection: "row", paddingVertical: 10, borderBottomWidth: i === 2 ? 0 : 1, borderBottomColor: "#EEE" }}>
              <Text style={{ flex: 1, textAlign: "center", color: "#333" }}>{item.date}</Text>
              <Text style={{ flex: 1, textAlign: "center", color: "#333" }}>{item.disease}</Text>
              <Text style={{ flex: 1, textAlign: "center", color: item.status === "Recovered" ? "#27AE60" : "#E67E22", fontWeight: "600" }}>
                {item.status}
              </Text>
            </View>
          ))}
        </View>

        {/* Tombol Simpan */}
        <TouchableOpacity onPress={handleSave} style={{ backgroundColor: "#7DAB00", paddingVertical: 14, borderRadius: 10, marginTop: 20, alignItems: "center" }}>
          <Text style={{ color: "#FFF", fontWeight: "bold", fontSize: 16 }}>Simpan</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Popup Sukses */}
      {showSuccess && (
        <View
          style={{
            position: "absolute",
            top: "40%",
            left: "50%",
            transform: [{ translateX: -110 }],
            backgroundColor: "#FFF",
            borderRadius: 12,
            padding: 25,
            alignItems: "center",
            width: 220,
            elevation: 5,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.2,
            shadowRadius: 4,
          }}
        >
          <Image
            source={{ uri: "https://img.icons8.com/?size=100&id=36872&format=png&color=7DAB00" }}
            style={{ width: 50, height: 50, marginBottom: 12 }}
          />
          <Text style={{ fontSize: 13, color: "#555", marginTop: 4, textAlign: "center", fontWeight: "bold" }}>
            Data berhasil disimpan
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  infoCard: { backgroundColor: "#FFF", borderRadius: 12, padding: 15, marginTop: 20, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 }
});

export default function App() {
  return (
    <SafeAreaProvider>
      <BlankContent />
    </SafeAreaProvider>
  );
}
