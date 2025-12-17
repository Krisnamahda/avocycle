// app/home.tsx
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BarChart } from "react-native-chart-kit";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

// ================== KONFIGURASI API ==================
const BASE_URL = "http://103.197.188.142:8090";

const getStoredToken = async (): Promise<string | null> => {
  try {
    const t1 = await AsyncStorage.getItem("authToken");
    const t2 = await AsyncStorage.getItem("token");
    return t1 || t2;
  } catch (e) {
    console.log("Gagal ambil token:", e);
    return null;
  }
};

function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  // --------- DATA DASHBOARD DARI BACKEND ----------
  const [totalPohon, setTotalPohon] = useState(0);
  const [buahPanen, setBuahPanen] = useState(0);
  const [pohonSakit, setPohonSakit] = useState(0);

  const [chartData, setChartData] = useState<any>({
    labels: ["W1"],
    datasets: [
      {
        data: [0],
        colors: [() => "#E74C3C"],
      },
    ],
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [userName, setUserName] = useState("Avo Garden");
  const [userPhone, setUserPhone] = useState("08xx-xxxx-xxxx");

  // warna untuk bar per minggu (kalau minggu lebih dari 8, dia bakal muter ulang)
  const weekColors = [
    "#E74C3C",
    "#F1C40F",
    "#27AE60",
    "#3498DB",
    "#9B59B6",
    "#F39C12",
    "#1ABC9C",
    "#7F8C8D",
  ];

  const legendColors = [
    { name: "W1", color: "#E74C3C" },
    { name: "W2", color: "#F1C40F" },
    { name: "W3", color: "#27AE60" },
    { name: "W4", color: "#3498DB" },
    { name: "W5", color: "#9B59B6" },
    { name: "W6", color: "#F39C12" },
    { name: "W7", color: "#1ABC9C" },
    { name: "W8", color: "#7F8C8D" },
  ];

  // ================== LOAD DASHBOARD ==================
  const loadDashboard = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);

      const token = await getStoredToken();
      if (!token) {
        setErrorMsg("Token tidak ditemukan, silakan login ulang.");
        return;
      }

      const headers = {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      };

      // 1) Ambil semua tanaman milik user (sudah di-filter di backend via JWT)
      const resTanaman = await fetch(`${BASE_URL}/tanaman`, { headers });
      if (!resTanaman.ok) {
        const txt = await resTanaman.text();
        console.log("Gagal GET /tanaman:", resTanaman.status, txt);
        setErrorMsg("Gagal mengambil data tanaman.");
        return;
      }

      const jsonTanaman = await resTanaman.json();
      console.log("Response GET /tanaman:", JSON.stringify(jsonTanaman));
      const listTanaman: any[] = jsonTanaman.data || [];
      setTotalPohon(listTanaman.length);

      // counter global
      let sickCount = 0;
      const readyPerWeek: Record<number, number> = {};

      // 2) Untuk setiap tanaman → cek summary penyakit + fase berbuah
      await Promise.all(
        listTanaman.map(async (t: any) => {
          const tanamanId = t.tanaman_id || t.id;
          if (!tanamanId) return;

          // ---- summary penyakit (untuk hitung pohon sakit) ----
          try {
            const resSummary = await fetch(
              `${BASE_URL}/tanaman/${tanamanId}/log-penyakit/summary`,
              { headers }
            );

            if (resSummary.ok) {
              const raw = await resSummary.json();
              // backend kemungkinan bentuknya { data: { last_status: "Sakit", ... } }
              const sumJson: any = raw.data || raw;

              if (
                sumJson.last_status === "Sakit" ||
                sumJson.last_status === "sakit"
              ) {
                sickCount += 1;
              }
            } else {
              const txt = await resSummary.text();
              console.log(
                "Gagal GET /log-penyakit/summary tanaman",
                tanamanId,
                resSummary.status,
                txt
              );
            }
          } catch (e) {
            console.log("Error summary penyakit tanaman", tanamanId, "=>", e);
          }

          // ---- fase berbuah (untuk buah siap panen + grafik) ----
          try {
            const resBerbuah = await fetch(
              `${BASE_URL}/fase-berbuah?tanaman_id=${tanamanId}`,
              { headers }
            );
            if (resBerbuah.ok) {
              const raw = await resBerbuah.json();
              // kemungkinan bentuknya { data: [...] }
              const dataBerbuah: any[] = raw.data || raw || [];

              dataBerbuah.forEach((item) => {
                const minggu = Number(item.minggu_ke || item.minggu || 0);
                const jumlah = Number(
                  item.jumlah_cover || item.jumlah || 0
                );
                if (!minggu || !jumlah) return;

                if (!readyPerWeek[minggu]) readyPerWeek[minggu] = 0;
                readyPerWeek[minggu] += jumlah;
              });
            } else {
              const txt = await resBerbuah.text();
              console.log(
                "Gagal GET /fase-berbuah tanaman",
                tanamanId,
                resBerbuah.status,
                txt
              );
            }
          } catch (e) {
            console.log("Error fase berbuah tanaman", tanamanId, "=>", e);
          }
        })
      );

      // set pohon sakit: minimal 0
      setPohonSakit(sickCount);

      // total buah siap panen = sum semua minggu
      const totalReady = Object.values(readyPerWeek).reduce(
        (sum, v) => sum + v,
        0
      );
      setBuahPanen(totalReady);

      // siapkan data untuk BarChart
      const weeks = Object.keys(readyPerWeek)
        .map((w) => Number(w))
        .filter((w) => !Number.isNaN(w))
        .sort((a, b) => a - b);

      if (weeks.length === 0) {
        // fallback kalau belum ada data sama sekali
        setChartData({
          labels: ["W1"],
          datasets: [
            {
              data: [0],
              colors: [() => "#E74C3C"],
            },
          ],
        });
      } else {
        const labels = weeks.map((w) => `W${w}`);
        const values = weeks.map((w) => readyPerWeek[w]);
        const colors = weeks.map(
          (_, idx) => () => weekColors[idx % weekColors.length]
        );

        setChartData({
          labels,
          datasets: [
            {
              data: values,
              colors,
            },
          ],
        });
      }
    } catch (err) {
      console.log("Error loadDashboard:", err);
      setErrorMsg("Terjadi kesalahan saat memuat dashboard.");
    } finally {
      setLoading(false);
    }
  };

  const loadUserInfo = async () => {
  try {
    // 1. cek profile custom
    const storedProfile = await AsyncStorage.getItem("profile");
    if (storedProfile) {
      const p = JSON.parse(storedProfile);
      if (p.name) setUserName(p.name);
      if (p.phone) setUserPhone(p.phone);
      return;
    }

    // 2. fallback ke user dari login
    const storedUser = await AsyncStorage.getItem("user");
    if (storedUser) {
      const u = JSON.parse(storedUser);
      if (u.name) setUserName(u.name);
      if (u.phone) setUserPhone(u.phone);
    }
  } catch (e) {
    console.log("Gagal load user info:", e);
  }
};

  useEffect(() => {
  loadDashboard();
  loadUserInfo();
}, []);

  return (
    <View style={{ flex: 1, backgroundColor: "#F2F2F2" }}>
      {/* ===== Header Hijau dengan Profil ===== */}
      <View
        style={{
          backgroundColor: "#7DAB00",
          paddingTop: insets.top + 10,
          paddingBottom: 20,
          paddingHorizontal: width * 0.05,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Image
            source={{
              uri: "https://plus.unsplash.com/premium_photo-1686269460458-d54b75d68fbf?q=80&w=387&auto=format&fit=crop",
            }}
            style={{
              width: 70,
              height: 70,
              borderRadius: 35,
              marginRight: 15,
              borderWidth: 3,
              borderColor: "#FFF",
            }}
          />
          <View>
            <Text
              style={{ color: "#FFF", fontSize: 20, fontWeight: "bold" }}
            >
              {userName}
            </Text>
            <Text style={{ color: "#FFF", fontSize: 14 }}>{userPhone}</Text>
          </View>
        </View>

        <Text
          style={{
            color: "#FFF",
            fontSize: 22,
            fontWeight: "bold",
            marginTop: 15,
          }}
        >
          Selamat Datang di {userName}!
        </Text>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginTop: 20,
          }}
        >
          <View style={styles.infoBox}>
            <Text style={{ fontSize: 12 }}>Total Pohon</Text>
            <Text style={{ fontSize: 18, fontWeight: "bold" }}>
              {totalPohon}
            </Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={{ fontSize: 12 }}>Buah Siap Panen</Text>
            <Text style={{ fontSize: 18, fontWeight: "bold" }}>
              {buahPanen}
            </Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={{ fontSize: 12 }}>Pohon Sakit</Text>
            <Text style={{ fontSize: 18, fontWeight: "bold" }}>
              {pohonSakit}
            </Text>
          </View>
        </View>
      </View>

      {/* ===== Kontainer Putih ===== */}
      <View
        style={{
          flex: 1,
          backgroundColor: "#FFF",
          borderTopLeftRadius: 25,
          borderTopRightRadius: 25,
          marginTop: -22,
          paddingHorizontal: 20,
          paddingTop: 20,
        }}
      >
        {errorMsg && (
          <Text
            style={{
              color: "#D9534F",
              marginBottom: 10,
              textAlign: "center",
              fontSize: 12,
            }}
          >
            {errorMsg}
          </Text>
        )}

        <View style={styles.chartContainer}>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "bold",
              textAlign: "center",
              marginBottom: 10,
            }}
          >
            Fase Siap Panen
          </Text>

          {loading ? (
            <View
              style={{
                paddingVertical: 30,
                alignItems: "center",
              }}
            >
              <ActivityIndicator size="small" color="#7DAB00" />
              <Text style={{ marginTop: 8, color: "#555", fontSize: 12 }}>
                Memuat data grafik...
              </Text>
            </View>
          ) : (
            <>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <BarChart
                  data={chartData}
                  width={Math.max(
                    width * 1.0,
                    chartData.labels.length * 40
                  )}
                  height={180}
                  fromZero
                  withCustomBarColorFromData
                  flatColor
                  chartConfig={{
                    backgroundColor: "#FFF",
                    backgroundGradientFrom: "#FFF",
                    backgroundGradientTo: "#FFF",
                    decimalPlaces: 0,
                    color: (opacity = 1) =>
                      `rgba(125,171,0,${opacity})`,
                    labelColor: (opacity = 1) =>
                      `rgba(0,0,0,${opacity})`,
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
                {legendColors.map((item, i) => (
                  <View
                    key={i}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      margin: 3,
                    }}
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
            </>
          )}
        </View>
      </View>

      {/* ===== Navbar Bawah ===== */}
      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          flexDirection: "row",
          justifyContent: "space-around",
          alignItems: "center",
          paddingVertical: 8,
          paddingBottom: insets.bottom + 6,
          borderTopWidth: 1,
          borderTopColor: "#DDD",
          backgroundColor: "#FFFFFF",
        }}
      >
        <TouchableOpacity
          style={{
            alignItems: "center",
            borderTopWidth: 2,
            borderTopColor: "#7DAB00",
            paddingTop: 8,
            marginTop: -8,
          }}
        >
          <Image
            source={{
              uri: "https://img.icons8.com/?size=100&id=86527&format=png&color=7DAB00",
            }}
            style={{ width: 25, height: 25 }}
          />
          <Text style={{ color: "#7DAB00", fontSize: 10, marginTop: 4 }}>
            Home
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{ alignItems: "center" }}
          onPress={() => router.push("/management")}
        >
          <Image
            source={{
              uri: "https://img.icons8.com/?size=100&id=99800&format=png&color=7DAB00",
            }}
            style={{ width: 25, height: 25 }}
          />
          <Text style={{ color: "#7DAB00", fontSize: 10, marginTop: 4 }}>
            Manage
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{ alignItems: "center" }}
          onPress={() => router.push("/history")}
        >
          <Image
            source={{
              uri: "https://img.icons8.com/?size=100&id=70294&format=png&color=7DAB00",
            }}
            style={{ width: 25, height: 25 }}
          />
          <Text style={{ color: "#7DAB00", fontSize: 10, marginTop: 4 }}>
            History
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{ alignItems: "center" }}
          onPress={() => router.push("/profile")}
        >
          <Image
            source={{
              uri: "https://img.icons8.com/?size=100&id=85147&format=png&color=7DAB00",
            }}
            style={{ width: 25, height: 25 }}
          />
          <Text style={{ color: "#7DAB00", fontSize: 10, marginTop: 4 }}>
            Profile
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  infoBox: {
    flex: 1,
    backgroundColor: "#FFF",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
    marginHorizontal: 5,
  },
  chartContainer: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
});

export default function BlankScreen() {
  return (
    <SafeAreaProvider>
      <HomeScreen />
    </SafeAreaProvider>
  );
}
