// app/manajement.tsx (atau nama file kamu sekarang)
import DateTimePicker from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

// ⬇️ PAKAI axios instance & BASE_URL DARI api.ts
import api, { BASE_URL } from "../api";

type TanamanItem = {
  tanaman_id: number;
  kode_tanaman: string;
  nama_tanaman: string;
  varietas: string;
  tanggal_tanam: string;
  masa_produksi_hari: number;
  foto_tanaman?: string | null;
};

// ✅ default image untuk kartu & detail
const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=400";

function BlankContent() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  // ===== STATE LIST TANAMAN DARI API =====
  const [tanamanList, setTanamanList] = useState<TanamanItem[]>([]);
  const [loadingList, setLoadingList] = useState<boolean>(false);
  const [listError, setListError] = useState<string | null>(null);

  // ===== STATE FORM TAMBAH TANAMAN =====
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [jenis, setJenis] = useState<string>("");
  const [showJenisDropdown, setShowJenisDropdown] = useState(false);

  const [tanggalDate, setTanggalDate] = useState<Date | null>(null);
  const [tanggalText, setTanggalText] = useState<string>("");
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [periode, setPeriode] = useState<string>("");
  const [kodeUnik, setKodeUnik] = useState<string>("");
  const [imageUri, setImageUri] = useState<string | null>(null);

  const [showSuccess, setShowSuccess] = useState(false);

  const dataJenis = ["Alpukat Mentega", "Alpukat Pluwang", "Alpukat Kendil"];

  const formatDateDisplay = (date: Date) => {
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
    });
  };

  const formatTanggalAPIToDisplay = (iso: string) => {
    if (!iso) return "-";
    const d = new Date(iso);
    return d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
    });
  };

  const mapJenisToVarietas = (j: string) => {
    const lower = j.toLowerCase();
    if (lower.includes("mentega")) return "Mentega";
    if (lower.includes("pluwang")) return "Pluwang";
    if (lower.includes("kendil")) return "Kendil";
    return j;
  };

  // ================== CAMERA ==================
  const handleOpenCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Izin kamera dibutuhkan",
          "Aktifkan izin kamera di pengaturan untuk mengambil foto."
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImageUri(result.assets[0].uri);
      }
    } catch (err) {
      console.log("Error open camera:", err);
      Alert.alert("Error", "Gagal membuka kamera");
    }
  };

  // ================== DATE PICKER ==================
  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (event.type === "dismissed") {
      setShowDatePicker(false);
      return;
    }

    if (selectedDate) {
      setTanggalDate(selectedDate);
      setTanggalText(formatDateDisplay(selectedDate));
      if (Platform.OS !== "ios") {
        setShowDatePicker(false);
      }
    }
  };

  // ================== FETCH LIST TANAMAN (pakai axios api) ==================
  const fetchTanaman = async () => {
    try {
      setLoadingList(true);
      setListError(null);

      const res = await api.get("/tanaman");
      const raw = res.data;
      console.log("Response GET /tanaman:", raw);

      const data: TanamanItem[] = raw.data || raw || [];
      setTanamanList(data);
    } catch (err: any) {
      console.log("Error fetchTanaman:", err);
      let msg = "Terjadi kesalahan saat mengambil data tanaman.";
      const data = err?.response?.data;
      if (data?.error || data?.message) {
        msg = data.error || data.message;
      }
      setListError(msg);
      setTanamanList([]);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchTanaman();
  }, []);

  // ================== SUBMIT TAMBAH TANAMAN (pakai axios api) ==================
const handleTambahPlant = async () => {
  if (submitting) return;

  if (!jenis) {
    Alert.alert("Error", "Silakan pilih jenis alpukat");
    return;
  }
  if (!tanggalDate) {
    Alert.alert("Error", "Silakan pilih tanggal tanam");
    return;
  }
  if (!periode) {
    Alert.alert("Error", "Silakan isi periode (hari)");
    return;
  }
  if (!kodeUnik) {
    Alert.alert("Error", "Silakan isi kode unik/blok (misal: U)");
    return;
  }

  try {
    setSubmitting(true);

    const varietas = mapJenisToVarietas(jenis);
    const kodeBlok = (kodeUnik.trim()[0] || "U").toUpperCase();

    const formData = new FormData();
    formData.append("kode_blok", kodeBlok);
    formData.append("nama_tanaman", jenis);
    formData.append("varietas", varietas);
    formData.append("tanggal_tanam", tanggalDate.toISOString());
    formData.append("masa_produksi_hari", periode);

    if (imageUri) {
      const filename =
        imageUri.split("/").pop() || `tanaman_${Date.now()}.jpg`;
      const ext = filename.split(".").pop()?.toLowerCase();
      const mime =
        ext === "png"
          ? "image/png"
          : ext === "webp"
          ? "image/webp"
          : "image/jpeg";

      formData.append("foto" as any, {
        uri: imageUri,
        name: filename,
        type: mime,
      } as any);
    }

    console.log("Kirim ke /tanaman (form-data) via axios...");

    let res;
    try {
      // COBA POST KE /tanaman
      res = await api.post("/tanaman", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Accept: "application/json",
        },
      });
    } catch (err: any) {
      // KALAU /tanaman 404 → coba endpoint alternatif /petani/tanaman
      if (err?.response?.status === 404) {
        console.log(
          "POST /tanaman 404, coba POST /petani/tanaman. Detail:",
          err.response?.data
        );
        res = await api.post("/petani/tanaman", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
            Accept: "application/json",
          },
        });
      } else {
        throw err;
      }
    }

    console.log("Response /tanaman (atau /petani/tanaman):", res.status, res.data);

    // reset form
    setShowModal(false);
    setJenis("");
    setTanggalDate(null);
    setTanggalText("");
    setPeriode("");
    setKodeUnik("");
    setImageUri(null);

    // popup sukses
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);

    // refresh list
    fetchTanaman();
  } catch (err: any) {
    console.log("Error handleTambahPlant:", err?.response?.status, err?.response?.data);
    let msg = "Gagal menambahkan tanaman ke server.";
    const data = err?.response?.data;
    if (data?.error || data?.message) {
      msg = data.error || data.message;
    }
    Alert.alert("Error", msg);
  } finally {
    // 🔥 INI PENTING BIAR TOMBOL BALIK JADI "Tambahkan"
    setSubmitting(false);
  }
};

  // ================== UI ==================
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
          MANAJEMEN KEBUN
        </Text>
      </View>

      {/* ===== LIST TANAMAN DARI API ===== */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingVertical: 20,
          backgroundColor: "#F2F2F2",
          paddingBottom: 120,
        }}
      >
        {loadingList && (
          <View
            style={{
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 40,
            }}
          >
            <ActivityIndicator size="small" color="#7DAB00" />
            <Text style={{ marginTop: 8, color: "#555" }}>
              Mengambil data tanaman...
            </Text>
          </View>
        )}

        {!loadingList && listError && (
          <View
            style={{
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 20,
              paddingVertical: 30,
            }}
          >
            <Text
              style={{
                textAlign: "center",
                color: "#D9534F",
                marginBottom: 6,
              }}
            >
              {listError}
            </Text>
          </View>
        )}

        {!loadingList && !listError && tanamanList.length === 0 && (
          <View
            style={{
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 20,
              paddingVertical: 30,
            }}
          >
            <Text
              style={{
                textAlign: "center",
                color: "#555",
                marginBottom: 6,
              }}
            >
              Belum ada tanaman.
            </Text>
            <Text style={{ textAlign: "center", color: "#555" }}>
              Tambah dulu dengan tombol + di kanan bawah.
            </Text>
          </View>
        )}

        {!loadingList &&
          !listError &&
          tanamanList.map((item) => {
            const fullFoto =
              item.foto_tanaman && item.foto_tanaman.trim().length > 0
                ? `${BASE_URL}${item.foto_tanaman}`
                : DEFAULT_IMAGE;

            return (
              <View
                key={item.tanaman_id}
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
                }}
              >
                <Image
                  source={{
                    uri: fullFoto,
                  }}
                  resizeMode="cover"
                  style={{
                    width: 75,
                    height: 100,
                    borderRadius: 6,
                    marginRight: 15,
                  }}
                />

                <View style={{ flex: 1, justifyContent: "space-between" }}>
                  <View>
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: "bold",
                        color: "#7dab00ff",
                      }}
                    >
                      {item.kode_tanaman}
                    </Text>
                    <Text style={{ fontSize: 13, color: "#555", marginTop: 2 }}>
                      Jenis: {item.nama_tanaman}
                    </Text>
                    <Text style={{ fontSize: 13, color: "#555", marginTop: 2 }}>
                      Varietas: {item.varietas || "-"}
                    </Text>
                    <Text style={{ fontSize: 13, color: "#555", marginTop: 2 }}>
                      Tanggal tanam:{" "}
                      {formatTanggalAPIToDisplay(item.tanggal_tanam)}
                    </Text>
                    <Text style={{ fontSize: 13, color: "#555", marginTop: 2 }}>
                      Periode produksi: {item.masa_produksi_hari} hari
                    </Text>
                  </View>

                  <View style={{ flexDirection: "row", marginTop: 8 }}>
                    <View
                      style={{
                        backgroundColor: "#7DAB00",
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        borderRadius: 6,
                        marginRight: 8,
                      }}
                    >
                      <Text
                        style={{
                          color: "#FFF",
                          fontSize: 12,
                          fontWeight: "600",
                        }}
                      >
                        Healthy
                      </Text>
                    </View>

                    <View
                      style={{
                        borderWidth: 1,
                        borderColor: "#7DAB00",
                        borderRadius: 6,
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                      }}
                    >
                      <Text
                        style={{
                          color: "#7DAB00",
                          fontSize: 12,
                          fontWeight: "600",
                        }}
                      >
                        Fase 1
                      </Text>
                    </View>
                  </View>
                </View>

                <View
                  style={{
                    justifyContent: "space-between",
                    alignItems: "flex-end",
                  }}
                >
                  <TouchableOpacity
                    style={{
                      backgroundColor: "#7DAB00",
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                    onPress={() =>
                      router.push({
                        pathname: "/detail",
                        params: {
                          tanamanId: String(item.tanaman_id),
                          kode: item.kode_tanaman,
                          nama: item.nama_tanaman,
                          varietas: item.varietas,
                          tanggalTanam: item.tanggal_tanam,
                          masaProduksi: String(item.masa_produksi_hari),
                          foto: fullFoto,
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
              </View>
            );
          })}
      </ScrollView>

      {/* ===== TOMBOL + MENGAMBANG ===== */}
      <TouchableOpacity
        style={{
          position: "absolute",
          bottom: 132,
          right: 20,
          backgroundColor: "#5C8600",
          width: 60,
          height: 60,
          borderRadius: 30,
          alignItems: "center",
          justifyContent: "center",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.3,
          shadowRadius: 4,
          elevation: 6,
        }}
        onPress={() => {
          setJenis("");
          setTanggalDate(null);
          setTanggalText("");
          setPeriode("");
          setKodeUnik("");
          setImageUri(null);
          setShowModal(true);
        }}
      >
        <Text style={{ color: "#FFF", fontSize: 36, lineHeight: 38 }}>+</Text>
      </TouchableOpacity>

      {/* ===== MODAL TAMBAH TANAMAN ===== */}
      <Modal visible={showModal} transparent animationType="fade">
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "center",
            alignItems: "center",
            padding: 20,
          }}
        >
          <View
            style={{
              width: "100%",
              backgroundColor: "#FFF",
              borderRadius: 12,
              padding: 20,
              maxHeight: "90%",
            }}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <Text
                style={{ fontSize: 18, fontWeight: "bold", marginBottom: 15 }}
              >
                Tambah tanaman
              </Text>

              {/* ===== JENIS ALPUKAT ===== */}
              <Text style={{ fontSize: 14, marginBottom: 5 }}>
                Jenis alpukat :
              </Text>
              <TouchableOpacity
                onPress={() => setShowJenisDropdown((prev) => !prev)}
                style={{
                  borderWidth: 1,
                  borderColor: "#CCC",
                  borderRadius: 8,
                  paddingVertical: 12,
                  paddingHorizontal: 10,
                  marginBottom: 5,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Text
                  style={{
                    color: jenis ? "#000" : "#999",
                    fontSize: 14,
                  }}
                >
                  {jenis || "--Pilih jenis--"}
                </Text>
                <Text style={{ fontSize: 16 }}>▾</Text>
              </TouchableOpacity>

              {showJenisDropdown && (
                <View
                  style={{
                    borderWidth: 1,
                    borderColor: "#CCC",
                    borderRadius: 8,
                    marginBottom: 15,
                  }}
                >
                  {dataJenis.map((item) => (
                    <TouchableOpacity
                      key={item}
                      onPress={() => {
                        setJenis(item);
                        setShowJenisDropdown(false);
                      }}
                      style={{
                        paddingVertical: 10,
                        paddingHorizontal: 10,
                        borderBottomWidth:
                          item === dataJenis[dataJenis.length - 1] ? 0 : 0.5,
                        borderBottomColor: "#EEE",
                      }}
                    >
                      <Text style={{ fontSize: 14 }}>{item}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {!showJenisDropdown && <View style={{ height: 10 }} />}

              {/* ===== TANGGAL TANAM ===== */}
              <Text style={{ fontSize: 14, marginBottom: 5 }}>
                Tanggal tanam :
              </Text>
              <TouchableOpacity
                onPress={() => setShowDatePicker(true)}
                style={{
                  borderWidth: 1,
                  borderColor: "#CCC",
                  borderRadius: 8,
                  paddingVertical: 12,
                  paddingHorizontal: 10,
                  marginBottom: 10,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Text
                  style={{
                    color: tanggalText ? "#000" : "#999",
                    fontSize: 14,
                  }}
                >
                  {tanggalText || "DD/MM/YY"}
                </Text>
                <Text style={{ fontSize: 16 }}>📅</Text>
              </TouchableOpacity>

              {showDatePicker && (
                <View
                  style={{
                    borderWidth: 1,
                    borderColor: "#CCC",
                    borderRadius: 8,
                    paddingVertical: 5,
                    paddingHorizontal: 5,
                    marginBottom: 15,
                  }}
                >
                  <DateTimePicker
                    value={tanggalDate || new Date()}
                    mode="date"
                    display={Platform.OS === "ios" ? "inline" : "default"}
                    minimumDate={new Date(1990, 0, 1)}
                    maximumDate={new Date(2030, 11, 31)}
                    onChange={handleDateChange}
                    themeVariant="light"
                  />

                  {Platform.OS === "ios" && (
                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        marginTop: 10,
                        paddingHorizontal: 5,
                      }}
                    >
                      <TouchableOpacity
                        onPress={() => setShowDatePicker(false)}
                        style={{
                          paddingVertical: 6,
                          paddingHorizontal: 16,
                          borderRadius: 8,
                          backgroundColor: "#E74C3C",
                        }}
                      >
                        <Text
                          style={{
                            color: "#FFF",
                            fontWeight: "bold",
                            fontSize: 13,
                          }}
                        >
                          Batal
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => {
                          const d = tanggalDate || new Date();
                          setTanggalDate(d);
                          setTanggalText(formatDateDisplay(d));
                          setShowDatePicker(false);
                        }}
                        style={{
                          paddingVertical: 6,
                          paddingHorizontal: 16,
                          borderRadius: 8,
                          backgroundColor: "#2ECC71",
                        }}
                      >
                        <Text
                          style={{
                            color: "#FFF",
                            fontWeight: "bold",
                            fontSize: 13,
                          }}
                        >
                          Pilih
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              )}

              {/* ===== PERIODE ===== */}
              <Text style={{ fontSize: 14, marginTop: 0, marginBottom: 5 }}>
                Periode :
              </Text>
              <View
                style={{
                  borderWidth: 1,
                  borderColor: "#CCC",
                  borderRadius: 8,
                  paddingHorizontal: 10,
                  marginBottom: 15,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <TextInput
                  value={periode}
                  onChangeText={setPeriode}
                  placeholder="Jarak buah di cover dan panen (hari)"
                  placeholderTextColor="#999"
                  keyboardType="number-pad"
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    fontSize: 14,
                    color: "#000",
                  }}
                />
                <Text style={{ fontSize: 16 }}>📅</Text>
              </View>

              {/* ===== KODE UNIK/BLOK ===== */}
              <Text style={{ fontSize: 14, marginBottom: 5 }}>
                Input Kode Unik :
              </Text>
              <TextInput
                value={kodeUnik}
                onChangeText={setKodeUnik}
                placeholder="Misal: U (Utara), S (Selatan)"
                placeholderTextColor="#999"
                style={{
                  borderWidth: 1,
                  borderColor: "#CCC",
                  borderRadius: 8,
                  padding: 10,
                  marginBottom: 15,
                  fontSize: 14,
                  color: "#000",
                }}
              />

              {/* ===== FOTO TANAMAN ===== */}
              <Text style={{ fontSize: 14, marginBottom: 5 }}>
                Foto tanaman :
              </Text>
              <TouchableOpacity
                style={{
                  borderWidth: 1,
                  borderColor: "#CCC",
                  borderRadius: 8,
                  padding: 10,
                  marginBottom: 15,
                  justifyContent: "center",
                  alignItems: "center",
                  height: 160,
                }}
                activeOpacity={0.9}
                onPress={handleOpenCamera}
              >
                {imageUri ? (
                  <Image
                    source={{ uri: imageUri }}
                    style={{ width: "100%", height: "100%", borderRadius: 6 }}
                    resizeMode="cover"
                  />
                ) : (
                  <Text style={{ fontSize: 36 }}>📷</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  alignSelf: "flex-start",
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "#007BFF",
                  paddingVertical: 10,
                  paddingHorizontal: 18,
                  borderRadius: 8,
                  marginBottom: 20,
                }}
                onPress={handleOpenCamera}
              >
                <Text style={{ color: "#FFF", fontWeight: "bold" }}>
                  Open Camera
                </Text>
              </TouchableOpacity>

              {/* ===== TOMBOL AKSI ===== */}
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  marginTop: 10,
                }}
              >
                <TouchableOpacity
                  onPress={() => setShowModal(false)}
                  style={{
                    backgroundColor: "#E74C3C",
                    paddingVertical: 10,
                    paddingHorizontal: 25,
                    borderRadius: 8,
                  }}
                >
                  <Text
                    style={{
                      color: "#FFF",
                      fontWeight: "bold",
                      fontSize: 14,
                    }}
                  >
                    Batalkan
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleTambahPlant}
                  style={{
                    backgroundColor: submitting ? "#27AE60aa" : "#2ECC71",
                    paddingVertical: 10,
                    paddingHorizontal: 25,
                    borderRadius: 8,
                  }}
                  disabled={submitting}
                >
                  <Text
                    style={{
                      color: "#FFF",
                      fontWeight: "bold",
                      fontSize: 14,
                    }}
                  >
                    {submitting ? "Menyimpan..." : "Tambahkan"}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ===== POPUP SUKSES ===== */}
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
              Plant added successfully
            </Text>
          </View>
        </View>
      </Modal>

      {/* ===== NAVBAR BAWAH ===== */}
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

export default function BlankScreen() {
  return (
    <SafeAreaProvider>
      <BlankContent />
    </SafeAreaProvider>
  );
}
