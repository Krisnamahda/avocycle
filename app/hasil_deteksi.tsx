// app/hasil_deteksi.tsx
import { getAuthToken } from "../utils/authToken";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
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
import axios from "axios";

import {
  HistoryApiItem,
  MedicalHistoryRow,
  mapHistoryForMedicalTable,
} from "../utils/historyMapping";

// Base URL backend
const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://103.197.188.142:8090";

function HasilDeteksiContent() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const params = useLocalSearchParams<{
    tanamanId?: string;
    imageUri?: string;
    status?: string;
    nama_penyakit?: string;
    saran_perawatan?: string;
    catatan?: string;
    gejala_terdeteksi?: string;
    saved_log_penyakit_id?: string;
    logId?: string; // kalau dari history
    fromHistory?: string;
  }>();

  const tanamanId = params.tanamanId ? String(params.tanamanId) : null;

  const imageUri =
    (params.imageUri as string) ||
    "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/NHYhiF9baz/zab148s1_expires_30_days.png";

  const status = (params.status as string) || "-";
  const namaPenyakit = (params.nama_penyakit as string) || "-";
  const saranPerawatan = (params.saran_perawatan as string) || "-";
  const catatan = (params.catatan as string) || "";

  const savedLogId =
    (params.saved_log_penyakit_id as string | undefined) ||
    (params.logId as string | undefined) ||
    undefined;

  const [medicalHistory, setMedicalHistory] = React.useState<
    MedicalHistoryRow[]
  >([]);
  const [loadingHistory, setLoadingHistory] = React.useState(false);

  let gejalaList: string[] = [];
  try {
    if (params.gejala_terdeteksi) {
      const parsed = JSON.parse(params.gejala_terdeteksi as string);
      if (Array.isArray(parsed)) {
        gejalaList = parsed;
      }
    }
  } catch (e) {
    console.warn("Gagal parse gejala_terdeteksi:", e);
  }

  const fromHistory = params.fromHistory === "1";

  const today = new Date();
  const tanggalDeteksi = today.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  // ---------- LOAD HISTORY DARI API (HANYA UNTUK fromHistory) ----------
  React.useEffect(() => {
    const loadHistory = async () => {
      if (!tanamanId) return;
      if (!fromHistory) return;

      try {
        setLoadingHistory(true);
        const token = await getAuthToken();
        const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

        // 1) Ambil master penyakit → buat map penyakit_id -> nama_penyakit
        const penyakitNameById: Record<number, string> = {};
        try {
          const penyakitResp = await axios.get(
            `${API_BASE_URL}/penyakit`,
            { headers }
          );

          // backend ListPenyakit balikin array langsung, bukan {data:[]}
          const penyakitList = penyakitResp.data as {
            penyakit_id: number;
            nama_penyakit: string;
            status: string; // "sehat" | "sakit"
          }[];

          penyakitList.forEach((p) => {
            if (
              p.status === "sakit" &&
              p.nama_penyakit &&
              p.nama_penyakit.trim().length > 0
            ) {
              penyakitNameById[p.penyakit_id] = p.nama_penyakit.trim();
            }
          });
        } catch (err) {
          console.warn("Gagal load master penyakit:", err);
        }

        // 2) Ambil history penyakit tanaman ini
        const resp = await axios.get<{
          data: HistoryApiItem[];
          page: number;
          page_size: number;
          total: number;
          total_pages: number;
        }>(
          `${API_BASE_URL}/tanaman/${tanamanId}/log-penyakit/history`,
          {
            params: { page: 1, page_size: 10 },
            headers,
          }
        );

        console.log("RESP HISTORY (hasil_deteksi):", resp.data);

        const historyData: HistoryApiItem[] = resp.data.data ?? [];

        // 3) Mapping ke bentuk tabel, pakai penyakitNameById
        const rows = mapHistoryForMedicalTable(historyData, penyakitNameById);

        // (opsional) kalau mau baris yang sama dengan savedLogId ditaruh paling atas:
        if (savedLogId) {
          rows.sort((a, b) => {
            // kita nggak punya logId di MedicalHistoryRow,
            // jadi cukup biarkan urutan default (by created_at DESC dari backend)
            return 0;
          });
        }

        setMedicalHistory(rows);
      } catch (e) {
        console.error("Gagal load medical history:", e);
        setMedicalHistory([]);
      } finally {
        setLoadingHistory(false);
      }
    };

    loadHistory();
  }, [tanamanId, fromHistory, savedLogId]);

  // ---------- ROWS UNTUK DITAMPILKAN DI TABEL ----------
  const rowsToShow: MedicalHistoryRow[] = React.useMemo(() => {
    if (fromHistory) {
      // Dari history → pakai data API, max 4 baris
      return medicalHistory.slice(0, 4);
    }

    // Dari hasil scan baru → cuma satu baris, pakai data hasil AI
    const statusDisplay: "Recovered" | "Ongoing" =
      status.toLowerCase() === "sehat" ? "Recovered" : "Ongoing";

    return [
      {
        date: tanggalDeteksi,
        disease: namaPenyakit || "-",
        status: statusDisplay,
      },
    ];
  }, [fromHistory, medicalHistory, status, namaPenyakit, tanggalDeteksi]);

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
          paddingTop: insets.top + 10,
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
          Hasil Deteksi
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
        {/* Plant info */}
        <Text
          style={{
            fontSize: 16,
            fontWeight: "bold",
            color: "#7DAB00",
            textAlign: "center",
          }}
        >
          Tanaman ID: {tanamanId ?? "-"}
        </Text>

        <Image
          source={{ uri: imageUri }}
          resizeMode="cover"
          style={{
            width: "100%",
            height: 150,
            borderRadius: 8,
            marginTop: 10,
          }}
        />

        {/* ===== Hasil Deteksi ===== */}
        <View
          style={{
            backgroundColor: "#FFF",
            borderRadius: 12,
            padding: 15,
            marginTop: 20,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
          }}
        >
          <Text
            style={{
              textAlign: "center",
              fontSize: 16,
              fontWeight: "bold",
              color: "#333",
              marginBottom: 10,
            }}
          >
            Hasil Deteksi
          </Text>

          {/* Status */}
          <View style={{ flexDirection: "row", marginBottom: 8 }}>
            <Text
              style={{
                fontSize: 14,
                color: "#000",
                width: 120,
              }}
            >
              Status
            </Text>
            <Text
              style={{
                fontSize: 14,
                color:
                  status.toLowerCase() === "sehat" ? "#27AE60" : "#E74C3C",
                fontWeight: "600",
              }}
            >
              : {status || "-"}
            </Text>
          </View>

          {/* Penyakit */}
          <View style={{ flexDirection: "row", marginBottom: 8 }}>
            <Text
              style={{
                fontSize: 14,
                color: "#000",
                width: 120,
              }}
            >
              Penyakit
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: "#000",
              }}
            >
              : {namaPenyakit || "-"}
            </Text>
          </View>

          {/* Tanggal Deteksi */}
          <View style={{ flexDirection: "row", marginBottom: 8 }}>
            <Text
              style={{
                fontSize: 14,
                color: "#000",
                width: 120,
              }}
            >
              Tanggal Deteksi
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: "#000",
              }}
            >
              :{" "}
              {fromHistory && rowsToShow.length > 0
                ? rowsToShow[0].date
                : tanggalDeteksi}
            </Text>
          </View>

          {/* Gejala */}
          {gejalaList.length > 0 && (
            <View style={{ marginTop: 10 }}>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "bold",
                  marginBottom: 4,
                }}
              >
                Gejala Terdeteksi:
              </Text>
              {gejalaList.map((g, i) => (
                <Text
                  key={i}
                  style={{
                    fontSize: 13,
                    color: "#333",
                    marginBottom: 2,
                  }}
                >
                  • {g}
                </Text>
              ))}
            </View>
          )}
        </View>

        {/* ===== Saran Perawatan ===== */}
        <View
          style={{
            backgroundColor: "#FFF",
            borderRadius: 12,
            padding: 15,
            marginTop: 20,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
          }}
        >
          <Text
            style={{
              textAlign: "center",
              fontSize: 16,
              fontWeight: "bold",
              color: "#333",
              marginBottom: 10,
            }}
          >
            Saran Perawatan
          </Text>

          <Text
            style={{
              fontSize: 14,
              color: "#333",
              marginBottom: 8,
              lineHeight: 20,
            }}
          >
            {saranPerawatan || "-"}
          </Text>

          {catatan ? (
            <Text
              style={{
                fontSize: 13,
                color: "#555",
                marginTop: 6,
              }}
            >
              Catatan: {catatan}
            </Text>
          ) : null}
        </View>

        {/* ===== Medical History ===== */}
        <View
          style={{
            backgroundColor: "#FFF",
            borderRadius: 12,
            padding: 15,
            marginTop: 20,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
          }}
        >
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

          {/* Header tabel */}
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

          {fromHistory && loadingHistory ? (
            <View
              style={{
                paddingVertical: 16,
                alignItems: "center",
              }}
            >
              <Text>Sedang memuat...</Text>
            </View>
          ) : rowsToShow.length === 0 ? (
            <View
              style={{
                paddingVertical: 16,
                alignItems: "center",
              }}
            >
              <Text style={{ color: "#6B7280" }}>
                Belum ada riwayat penyakit untuk tanaman ini.
              </Text>
            </View>
          ) : (
            rowsToShow.map((item, i) => {
              const isRecovered = item.status === "Recovered";
              const diseaseLabel =
                item.disease && item.disease !== "Unknown"
                  ? item.disease
                  : "-";

              return (
                <View
                  key={`${item.date}-${i}`}
                  style={{
                    flexDirection: "row",
                    paddingVertical: 10,
                    borderBottomWidth:
                      i === rowsToShow.length - 1 ? 0 : 1,
                    borderBottomColor: "#EEE",
                  }}
                >
                  <Text
                    style={{
                      flex: 1,
                      textAlign: "center",
                      color: "#333",
                    }}
                  >
                    {item.date}
                  </Text>
                  <Text
                    style={{
                      flex: 1,
                      textAlign: "center",
                      color: "#333",
                    }}
                  >
                    {diseaseLabel}
                  </Text>
                  <Text
                    style={{
                      flex: 1,
                      textAlign: "center",
                      color: isRecovered ? "#27AE60" : "#E67E22",
                      fontWeight: "600",
                    }}
                  >
                    {item.status}
                  </Text>
                </View>
              );
            })
          )}
        </View>

        {/* Tombol bawah */}
        {!fromHistory && (
          <View
            style={{
              flexDirection: "row",
              marginTop: 24,
              justifyContent: "space-between",
            }}
          >
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: "#7DAB00",
                paddingVertical: 14,
                borderRadius: 8,
                marginRight: 8,
                alignItems: "center",
              }}
              onPress={() => router.push("/history")}
            >
              <Text
                style={{
                  color: "#FFF",
                  fontWeight: "bold",
                  fontSize: 16,
                }}
              >
                Simpan hasil
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: "#E0E0E0",
                paddingVertical: 14,
                borderRadius: 8,
                marginLeft: 8,
                alignItems: "center",
              }}
              onPress={() => router.back()}
            >
              <Text
                style={{
                  color: "#555",
                  fontWeight: "bold",
                  fontSize: 16,
                }}
              >
                Kembali
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {fromHistory && (
          <View
            style={{
              marginTop: 24,
              alignItems: "center",
            }}
          >
            <TouchableOpacity
              style={{
                width: "60%",
                backgroundColor: "#E0E0E0",
                paddingVertical: 14,
                borderRadius: 8,
                alignItems: "center",
              }}
              onPress={() => router.back()}
            >
              <Text
                style={{
                  color: "#555",
                  fontWeight: "bold",
                  fontSize: 16,
                }}
              >
                Kembali
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

export default function HasilDeteksiScreen() {
  return (
    <SafeAreaProvider>
      <HasilDeteksiContent />
    </SafeAreaProvider>
  );
}
