// app/detail_buyer.tsx
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Linking,
} from "react-native";
import { BarChart } from "react-native-chart-kit";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { addToCart, getTanamanDetail } from "../api";

const { width } = Dimensions.get("window");

function BlankContent() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ tanamanId?: string }>();
  const tanamanId = params.tanamanId;

  const [tanaman, setTanaman] = useState<any | null>(null);

  const [healthStatus, setHealthStatus] = useState<"Healthy" | "Sick">(
    "Healthy"
  );
  const [showSuccess, setShowSuccess] = useState(false);

  // ======== DATA GRAFIK FASE BERBUNGA (dummy, UI saja) ========
  const baseColors = [() => "#E74C3C", () => "#F1C40F", () => "#27AE60"];
  const colors = Array.from({ length: 8 }, () => baseColors).flat();

  const chartData = {
    labels: [
      "",
      "Week 1",
      "",
      "",
      "Week 2",
      "",
      "",
      "Week 3",
      "",
      "",
      "Week 4",
      "",
      "",
      "Week 5",
      "",
      "",
      "Week 6",
      "",
      "",
      "Week 7",
      "",
      "",
      "Week 8",
      "",
    ],
    datasets: [
      {
        data: [
          20, 25, 23, 30, 35, 32, 28, 27, 26, 40, 45, 43, 50, 52, 48, 55, 57,
          54, 60, 65, 63, 70, 72, 68,
        ],
        colors: colors,
      },
    ],
  };

  const siapPanenData = {
    labels: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"],
    datasets: [
      {
        data: [20, 35, 25, 40, 30, 45, 50, 38],
        colors: [
          () => "#E74C3C",
          () => "#F1C40F",
          () => "#27AE60",
          () => "#3498DB",
          () => "#9B59B6",
          () => "#F39C12",
          () => "#1ABC9C",
          () => "#7F8C8D",
        ],
      },
    ],
  };

  const siapPanenLegend = [
    { name: "W1", color: "#E74C3C" },
    { name: "W2", color: "#F1C40F" },
    { name: "W3", color: "#27AE60" },
    { name: "W4", color: "#3498DB" },
    { name: "W5", color: "#9B59B6" },
    { name: "W6", color: "#F39C12" },
    { name: "W7", color: "#1ABC9C" },
    { name: "W8", color: "#7F8C8D" },
  ];

  // ===== Siklus Pertumbuhan (dummy data) =====
  const [activePage, setActivePage] = useState(1);
  const [entries] = useState({
    1: [
      { date: "01 Jan 2025", field1: "5", field2: "3", field3: "2" },
      { date: "08 Jan 2025", field1: "6", field2: "4", field3: "3" },
    ],
    2: [
      {
        date: "15 Jan 2025",
        entry: "10",
        color: "#E74C3C",
        extraDate: "20 Jan 2025",
      },
    ],
    3: [
      { date: "20 Jan 2025", entry: "10", color: "#E74C3C", panen: true },
      { date: "27 Jan 2025", entry: "12", color: "#F1C40F", panen: false },
      { date: "03 Feb 2025", entry: "8", color: "#27AE60", panen: true },
    ],
  });

  // ===== Fetch detail tanaman dari BE =====
  useEffect(() => {
    const init = async () => {
      if (!tanamanId) return;

      try {
        const res = await getTanamanDetail(tanamanId);
        const data = res.data?.data || res.data;
        setTanaman(data);

        const statusText =
          data?.status_kesehatan ||
          data?.health_status ||
          data?.status ||
          data?.kesehatan ||
          "";
        if (String(statusText).toLowerCase().includes("sakit")) {
          setHealthStatus("Sick");
        } else {
          setHealthStatus("Healthy");
        }
      } catch (err) {
        console.log("Error fetch detail tanaman:", err);
      }
    };

    init();
  }, [tanamanId]);

  const kodePohon =
    tanaman?.kode_pohon || tanaman?.kode || tanaman?.label || "P001";
  const jenis =
    tanaman?.jenis || tanaman?.jenis_tanaman || tanaman?.varietas || "Alpukat Hass";
  const umur =
    tanaman?.umur || tanaman?.usia || tanaman?.age || "3";
  const imageUrl =
    tanaman?.image_url ||
    tanaman?.foto ||
    "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/NHYhiF9baz/zab148s1_expires_30_days.png";

  const handleAddToCart = async () => {
    try {
      if (!tanamanId && !tanaman?.id) return;

      await addToCart({
        tanaman_id: tanaman?.id || tanamanId!,
      });

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    } catch (err) {
      console.log("Add to cart error:", err);
    }
  };

  const handleWhatsApp = () => {
    const url = "https://wa.me/628123456789"; // ganti ke nomor tujuan BE kalau ada
    Linking.openURL(url);
  };

  const renderTable = () => {
    if (activePage === 1) {
      return (
        <>
          <View style={styles.tableHeader}>
            <Text style={styles.tableHeaderText}>Tanggal</Text>
            <Text style={styles.tableHeaderText}>Muncul Bunga</Text>
            <Text style={styles.tableHeaderText}>Pecah Bunga</Text>
            <Text style={styles.tableHeaderText}>Pentil Pertama</Text>
          </View>
          {entries[1].map((item, i) => (
            <View key={i} style={styles.tableRow}>
              <Text style={styles.tableCell}>{item.date}</Text>
              <Text style={styles.tableCell}>{item.field1}</Text>
              <Text style={styles.tableCell}>{item.field2}</Text>
              <Text style={styles.tableCell}>{item.field3}</Text>
            </View>
          ))}
        </>
      );
    } else if (activePage === 2) {
      return (
        <>
          <View style={styles.tableHeader}>
            <Text style={styles.tableHeaderText}>Tanggal</Text>
            <Text style={styles.tableHeaderText}>Cover</Text>
            <Text style={styles.tableHeaderText}>Label</Text>
            <Text style={styles.tableHeaderText}>Estimasi</Text>
          </View>
          {entries[2].map((item, i) => (
            <View key={i} style={styles.tableRow}>
              <Text style={styles.tableCell}>{item.date}</Text>
              <Text style={styles.tableCell}>{item.entry}</Text>
              <View
                style={[styles.colorBox, { backgroundColor: item.color }]}
              />
              <Text style={styles.tableCell}>{item.extraDate}</Text>
            </View>
          ))}
        </>
      );
    } else {
      return (
        <>
          <View style={styles.tableHeader}>
            <Text style={styles.tableHeaderText}>Estimasi</Text>
            <Text style={styles.tableHeaderText}>Cover</Text>
            <Text style={styles.tableHeaderText}>Label</Text>
            <Text style={styles.tableHeaderText}>Panen</Text>
          </View>
          {entries[3].map((item, i) => (
            <View key={i} style={styles.tableRow}>
              <Text style={styles.tableCell}>{item.date}</Text>
              <Text style={styles.tableCell}>{item.entry}</Text>
              <View
                style={[styles.colorBox, { backgroundColor: item.color }]}
              />
              <Text style={styles.tableCell}>
                {item.panen ? "✔️" : "❌"}
              </Text>
            </View>
          ))}
        </>
      );
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      {/* Top Bar */}
      <View
        style={{
          backgroundColor: "#7DAB00",
          paddingHorizontal: 15,
          paddingTop: insets.top + 10,
          paddingBottom: 10,
          justifyContent: "flex-end",
        }}
      >
        <Text style={{ color: "#FFF", fontSize: 22, fontWeight: "bold" }}>
          DETAIL TANAMAN
        </Text>
      </View>

      <ScrollView
        style={{
          flex: 1,
          backgroundColor: "#F2F2F2",
          paddingHorizontal: 20,
          paddingTop: 25,
        }}
        contentContainerStyle={{ paddingBottom: 140 }}
      >
        {/* Plant Info */}
        <Text
          style={{
            fontSize: 16,
            fontWeight: "bold",
            color: "#7DAB00",
            textAlign: "center",
          }}
        >
          {kodePohon}
        </Text>
        <Image
          source={{ uri: imageUrl }}
          resizeMode="cover"
          style={{
            width: 150,
            height: 170,
            borderRadius: 8,
            alignSelf: "center",
            marginTop: 10,
          }}
        />

        <View style={styles.infoCard}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <View>
              <View style={{ flexDirection: "row", marginBottom: 8 }}>
                <Text style={{ fontSize: 14, color: "#000", width: 120 }}>
                  Jenis Tanaman
                </Text>
                <Text style={{ fontSize: 14, color: "#000" }}>
                  : {jenis}
                </Text>
              </View>
              <View style={{ flexDirection: "row", marginBottom: 8 }}>
                <Text style={{ fontSize: 14, color: "#000", width: 120 }}>
                  Umur
                </Text>
                <Text style={{ fontSize: 14, color: "#000" }}>
                  : {umur} Tahun
                </Text>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={{ fontSize: 14, color: "#000", width: 120 }}>
                  Status Kesehatan
                </Text>
                <View
                  style={{
                    backgroundColor:
                      healthStatus === "Healthy" ? "#7DAB00" : "#D9534F",
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 6,
                  }}
                >
                  <Text
                    style={{
                      color: "#FFF",
                      fontSize: 12,
                      fontWeight: "600",
                    }}
                  >
                    {healthStatus}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Growth Chart Fase Berbunga */}
        <View style={styles.infoCard}>
          <Text
            style={{
              textAlign: "center",
              fontSize: 16,
              fontWeight: "bold",
              color: "#333",
              marginBottom: 10,
            }}
          >
            Fase Berbunga
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <BarChart
              data={chartData}
              width={width * 1.2}
              height={230}
              fromZero
              withCustomBarColorFromData
              flatColor
              showValuesOnTopOfBars={false}
              chartConfig={{
                backgroundColor: "#FFF",
                backgroundGradientFrom: "#FFF",
                backgroundGradientTo: "#FFF",
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(125,171,0,${opacity})`,
                labelColor: (opacity = 1) => `rgba(0,0,0,${opacity})`,
                barPercentage: 0.3,
                propsForBackgroundLines: { strokeWidth: 0 },
                propsForLabels: { fontSize: 10 },
              }}
              style={{ borderRadius: 10, marginVertical: 8 }}
            />
          </ScrollView>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              marginTop: 10,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginRight: 15,
              }}
            >
              <View
                style={{
                  width: 12,
                  height: 12,
                  backgroundColor: "#E74C3C",
                  marginRight: 5,
                }}
              />
              <Text style={{ fontSize: 10 }}>Muncul Bunga</Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginRight: 15,
              }}
            >
              <View
                style={{
                  width: 12,
                  height: 12,
                  backgroundColor: "#F1C40F",
                  marginRight: 5,
                }}
              />
              <Text style={{ fontSize: 10 }}>Pecah Bunga</Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View
                style={{
                  width: 12,
                  height: 12,
                  backgroundColor: "#27AE60",
                  marginRight: 5,
                }}
              />
              <Text style={{ fontSize: 10 }}>Pentil Pertama</Text>
            </View>
          </View>
        </View>

        {/* Fase Siap Panen */}
        <View style={styles.infoCard}>
          <Text
            style={{
              textAlign: "center",
              fontSize: 16,
              fontWeight: "bold",
              color: "#333",
              marginBottom: 10,
            }}
          >
            Fase Siap Panen
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <BarChart
              data={siapPanenData}
              width={width * 1.2}
              height={180}
              fromZero
              withCustomBarColorFromData
              flatColor
              chartConfig={{
                backgroundColor: "#FFF",
                backgroundGradientFrom: "#FFF",
                backgroundGradientTo: "#FFF",
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(125,171,0,${opacity})`,
                labelColor: (opacity = 1) => `rgba(0,0,0,${opacity})`,
                propsForBackgroundLines: { strokeWidth: 0 },
                barPercentage: 0.6,
              }}
              style={{ borderRadius: 12 }}
            />
          </ScrollView>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "center",
              marginTop: 8,
            }}
          >
            {siapPanenLegend.map((item, i) => (
              <View
                key={i}
                style={{ flexDirection: "row", alignItems: "center", margin: 3 }}
              >
                <View
                  style={{
                    width: 10,
                    height: 10,
                    backgroundColor: item.color,
                    marginRight: 4,
                    borderRadius: 2,
                  }}
                />
                <Text style={{ fontSize: 10 }}>{item.name}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Medical History (dummy) */}
        <View style={styles.infoCard}>
          <Text
            style={{
              textAlign: "center",
              fontSize: 16,
              fontWeight: "bold",
              color: "#333",
              marginBottom: 15,
            }}
          >
            Medical History
          </Text>
          <View
            style={{
              flexDirection: "row",
              backgroundColor: "#7DAB00",
              paddingVertical: 8,
              borderTopLeftRadius: 8,
              borderTopRightRadius: 8,
            }}
          >
            <Text
              style={{
                flex: 1,
                color: "#FFF",
                fontWeight: "bold",
                textAlign: "center",
              }}
            >
              Date
            </Text>
            <Text
              style={{
                flex: 1,
                color: "#FFF",
                fontWeight: "bold",
                textAlign: "center",
              }}
            >
              Disease
            </Text>
            <Text
              style={{
                flex: 1,
                color: "#FFF",
                fontWeight: "bold",
                textAlign: "center",
              }}
            >
              Status
            </Text>
          </View>
          {[
            { date: "12 Sep 2025", disease: "Leaf Spot", status: "Recovered" },
            { date: "28 Jun 2025", disease: "Leaf Spot", status: "Recovered" },
            { date: "10 Mei 2025", disease: "Root Rot", status: "Ongoing" },
          ].map((item, i) => (
            <View
              key={i}
              style={{
                flexDirection: "row",
                paddingVertical: 10,
                borderBottomWidth: i === 2 ? 0 : 1,
                borderBottomColor: "#EEE",
              }}
            >
              <Text
                style={{ flex: 1, textAlign: "center", color: "#333" }}
              >
                {item.date}
              </Text>
              <Text
                style={{ flex: 1, textAlign: "center", color: "#333" }}
              >
                {item.disease}
              </Text>
              <Text
                style={{
                  flex: 1,
                  textAlign: "center",
                  color:
                    item.status === "Recovered" ? "#27AE60" : "#E67E22",
                  fontWeight: "600",
                }}
              >
                {item.status}
              </Text>
            </View>
          ))}
        </View>

        {/* Siklus Pertumbuhan */}
        <View style={styles.infoCard}>
          <Text
            style={{
              textAlign: "center",
              fontSize: 16,
              fontWeight: "bold",
              color: "#333",
              marginBottom: 15,
            }}
          >
            Siklus Pertumbuhan
          </Text>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              marginBottom: 10,
            }}
          >
            {["Berbunga", "Berbuah", "Panen"].map((label, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => setActivePage(index + 1)}
                style={{
                  paddingVertical: 6,
                  paddingHorizontal: 18,
                  marginHorizontal: 5,
                  borderRadius: 5,
                  backgroundColor:
                    activePage === index + 1 ? "#7DAB00" : "#EEE",
                }}
              >
                <Text
                  style={{
                    color: activePage === index + 1 ? "#FFF" : "#333",
                    fontWeight: "bold",
                  }}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView style={{ maxHeight: 250 }}>{renderTable()}</ScrollView>
        </View>

        {/* Tombol Keranjang & WhatsApp */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-around",
            marginTop: 20,
            marginBottom: 40,
          }}
        >
          <TouchableOpacity
            onPress={handleAddToCart}
            style={{
              flexDirection: "row",
              alignItems: "center",
              padding: 12,
              backgroundColor: "#FFF",
              borderRadius: 10,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 4,
              elevation: 3,
            }}
          >
            <Image
              source={{
                uri: "https://img.icons8.com/?size=100&id=15893&format=png&color=7DAB00",
              }}
              style={{ width: 24, height: 24, marginRight: 8 }}
            />
            <Text style={{ fontWeight: "bold", color: "#7DAB00" }}>
              Masukkan Keranjang
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleWhatsApp}
            style={{
              flexDirection: "row",
              alignItems: "center",
              padding: 12,
              backgroundColor: "#7DAB00",
              borderRadius: 10,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 4,
              elevation: 3,
            }}
          >
            <Image
              source={{
                uri: "https://img.icons8.com/?size=100&id=16466&format=png&color=FFFFFF",
              }}
              style={{ width: 24, height: 24, marginRight: 8 }}
            />
            <Text style={{ fontWeight: "bold", color: "#FFFFFF" }}>
              WhatsApp
            </Text>
          </TouchableOpacity>
        </View>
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
            Data berhasil disimpan
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  infoCard: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 15,
    marginTop: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#7DAB00",
    padding: 8,
    borderRadius: 5,
  },
  tableHeaderText: {
    flex: 1,
    color: "#FFF",
    textAlign: "center",
    fontWeight: "bold",
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#EEE",
  },
  tableCell: {
    flex: 1,
    textAlign: "center",
  },
  colorBox: {
    flex: 1,
    height: 20,
    borderRadius: 4,
    marginHorizontal: 10,
  },
});

export default function App() {
  return (
    <SafeAreaProvider>
      <BlankContent />
    </SafeAreaProvider>
  );
}
