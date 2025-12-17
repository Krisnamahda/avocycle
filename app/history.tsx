// app/history.tsx
import { getAuthToken } from "../utils/authToken";
import React from "react";
import {
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import axios from "axios";

import {
  HistoryApiItem,
  HistoryCardItem,
  TanamanApiItemBasic as TanamanApiItem,
  mapHistoryForHistoryScreen,
  PenyakitNameMap,
} from "../utils/historyMapping";

// Base URL backend
const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://103.197.188.142:8090";

// Helper buat bikin URL gambar full
const DEFAULT_IMAGE =
  "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/NHYhiF9baz/zab148s1_expires_30_days.png";

const buildImageUrl = (path?: string | null): string => {
  if (!path || path.trim().length === 0) return DEFAULT_IMAGE;
  const uri = path.trim();
  if (uri.startsWith("http://") || uri.startsWith("https://")) {
    return uri;
  }
  // kalau dari backend bentuknya "/uploads/penyakit/xxx.jpg"
  return `${API_BASE_URL}${uri.startsWith("/") ? "" : "/"}${uri}`;
};

// Tipe respon /penyakit (dari controller ListPenyakit)
type PenyakitApiItem = {
  penyakit_id: number;
  nama_penyakit: string;
  deskripsi: string;
  status: string; // "sehat" | "sakit"
};

function HistoryContent() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [items, setItems] = React.useState<HistoryCardItem[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [errorText, setErrorText] = React.useState<string | null>(null);

  const [page] = React.useState(1); // sekarang cuma 1 halaman
  const [totalPages] = React.useState(1);

  const loadHistory = React.useCallback(async () => {
    try {
      setLoading(true);
      setErrorText(null);

      const token = await getAuthToken();
      const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

      // 0) Ambil daftar master penyakit untuk mapping id -> nama
      let penyakitNameById: PenyakitNameMap = {};
      try {
        const penyakitResp = await axios.get<PenyakitApiItem[]>(
          `${API_BASE_URL}/penyakit`,
          { headers }
        );
        const penyakitList = penyakitResp.data ?? [];
        penyakitList.forEach((p) => {
          // kita pakai hanya yg status "sakit" dan punya nama
          if (p.status === "sakit" && p.nama_penyakit?.trim().length > 0) {
            penyakitNameById[p.penyakit_id] = p.nama_penyakit.trim();
          }
        });
      } catch (e) {
        console.warn(
          "Gagal load master penyakit, fallback ke penyakit_id saja"
        );
      }

      // 1) Ambil semua tanaman milik user
      const tanamanResp = await axios.get<{ data: TanamanApiItem[] }>(
        `${API_BASE_URL}/tanaman`,
        { headers }
      );

      const tanamanList = tanamanResp.data.data ?? [];

      if (tanamanList.length === 0) {
        setItems([]);
        return;
      }

      // 2) Untuk tiap tanaman, ambil 1 log penyakit terbaru dari /history
      const historyPromises = tanamanList.map(async (tanaman) => {
        try {
          const resp = await axios.get<{
            data: HistoryApiItem[];
            total: number;
            page: number;
            page_size: number;
            total_pages: number;
          }>(
            `${API_BASE_URL}/tanaman/${tanaman.tanaman_id}/log-penyakit/history`,
            {
              params: { page: 1, page_size: 1 },
              headers,
            }
          );

          const data = resp.data.data ?? [];

          if (data.length > 0) {
            console.log("RAW HISTORY TANAMAN", tanaman.tanaman_id);
            console.log(JSON.stringify(data[0], null, 2));
          }

          return data[0] || null;
        } catch (err) {
          console.error("Gagal load history tanaman", tanaman.tanaman_id, err);
          return null;
        }
      });

      const historyResults = await Promise.all(historyPromises);
      const allHistory: HistoryApiItem[] = historyResults.filter(
        (h): h is HistoryApiItem => h !== null
      );

      if (allHistory.length === 0) {
        setItems([]);
        return;
      }

      // 3) Map ke bentuk card, sambil inject nama penyakit dari penyakitNameById
      const mapped = mapHistoryForHistoryScreen(
        allHistory,
        tanamanList,
        penyakitNameById
      );
      setItems(mapped);
    } catch (err) {
      console.error("Gagal load history:", err);
      setErrorText("Gagal memuat history");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // reload setiap screen difokuskan
  useFocusEffect(
    React.useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  const getStatusColor = (status: string) => {
    return status.toLowerCase() === "sakit" ? "#D9534F" : "#7DAB00";
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F2F2F2" }}>
      {/* ===== Bar Atas ===== */}
      <View
        style={{
          backgroundColor: "#7DAB00",
          paddingHorizontal: 15,
          paddingTop: insets.top + 10,
          paddingBottom: 15,
        }}
      >
        <Text style={{ color: "#FFF", fontSize: 22, fontWeight: "bold" }}>
          History
        </Text>
      </View>

      {/* ===== Konten Tengah ===== */}
      {loading && items.length === 0 ? (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <ActivityIndicator size="large" color="#7DAB00" />
          <Text style={{ marginTop: 10 }}>Memuat history...</Text>
        </View>
      ) : errorText && items.length === 0 ? (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text>{errorText}</Text>
        </View>
      ) : items.length === 0 ? (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text>Belum ada history.</Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingVertical: 20, paddingBottom: 120 }}
        >
          {items.map((item) => {
            const fullImageUri = buildImageUrl(item.imageUrl);

            return (
              <View
                key={item.id}
                style={{
                  flexDirection: "row",
                  backgroundColor: "#FFFFFF",
                  borderRadius: 10,
                  padding: 15,
                  marginHorizontal: 16,
                  marginBottom: 15,
                  shadowColor: "#00000040",
                  shadowOpacity: 0.2,
                  shadowOffset: { width: 0, height: 3 },
                  shadowRadius: 3,
                  elevation: 3,
                  alignItems: "center",
                }}
              >
                <Image
                  source={{
                    uri: fullImageUri,
                  }}
                  resizeMode="cover"
                  style={{
                    width: 75,
                    height: 100,
                    borderRadius: 6,
                    marginRight: 15,
                  }}
                />

                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 15,
                      fontWeight: "bold",
                      color: "#7DAB00",
                      marginBottom: 4,
                    }}
                  >
                    {item.tanamanName || "Tanaman"}
                  </Text>
                  <Text style={{ fontSize: 13, color: "#555", marginTop: 2 }}>
                    Jenis: {item.jenis || "-"}
                  </Text>
                  <Text style={{ fontSize: 13, color: "#555", marginTop: 2 }}>
                    Penyakit: {item.penyakit || "-"}
                  </Text>
                  <Text style={{ fontSize: 13, color: "#555", marginTop: 2 }}>
                    Tanggal cek: {item.tanggalCek}
                  </Text>

                  <View
                    style={{
                      backgroundColor: getStatusColor(item.status),
                      borderRadius: 6,
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      marginTop: 8,
                      alignSelf: "flex-start",
                    }}
                  >
                    <Text
                      style={{
                        color: "#FFF",
                        fontSize: 12,
                        fontWeight: "600",
                      }}
                    >
                      {item.status}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={{
                    backgroundColor: "#7DAB00",
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    alignItems: "center",
                    justifyContent: "center",
                    marginLeft: 10,
                  }}
                  onPress={() =>
                    router.push({
                      pathname: "/hasil_deteksi",
                      params: {
                        fromHistory: "1",
                        tanamanId: String(item.tanamanId),
                        status: item.status,
                        nama_penyakit: item.penyakit || "",
                        saran_perawatan: item.saran || "",
                        imageUri: fullImageUri,
                        logId: item.id,
                      },
                    })
                  }
                >
                  <Image
                    source={{
                      uri: "https://img.icons8.com/?size=100&id=85504&format=png&color=FFFFFF",
                    }}
                    style={{ width: 20, height: 20 }}
                  />
                </TouchableOpacity>
              </View>
            );
          })}

          {/* Pagination (sekarang cuma 1 halaman, tombol non-aktif) */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              marginTop: 10,
            }}
          >
            <Text
              style={{
                fontSize: 20,
                color: "#CCC",
                marginHorizontal: 20,
              }}
            >
              {"<"}
            </Text>

            <View
              style={{
                backgroundColor: "#7DAB00",
                borderRadius: 6,
                paddingHorizontal: 20,
                paddingVertical: 6,
              }}
            >
              <Text style={{ color: "#FFF", fontWeight: "bold" }}>{page}</Text>
            </View>

            <Text
              style={{
                fontSize: 20,
                color: "#CCC",
                marginHorizontal: 20,
              }}
            >
              {">"}
            </Text>
          </View>
        </ScrollView>
      )}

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
          style={{ alignItems: "center" }}
          onPress={() => router.push("/home")}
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
              uri: "https://img.icons8.com/?size=100&id=70294&format=png&color=7DAB00",
            }}
            style={{ width: 25, height: 25 }}
          />
          <Text style={{ color: "#7DAB00", fontSize: 10, marginTop: 4 }}>
            History
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push("/profile")}
          style={{ alignItems: "center" }}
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

export default function HistoryScreen() {
  return (
    <SafeAreaProvider>
      <HistoryContent />
    </SafeAreaProvider>
  );
}
