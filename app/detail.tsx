// app/detail.tsx
import DateTimePicker from "@react-native-community/datetimepicker";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  Dimensions,
  Image,
  Keyboard,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { BarChart } from "react-native-chart-kit";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

// ⬇️ pakai axios instance & BASE_URL dari api.ts
import api, { BASE_URL } from "../api";

import {
  HistoryApiItem,
  MedicalHistoryRow,
  PenyakitNameMap,
  mapHistoryForMedicalTable,
} from "../utils/historyMapping";

const { width } = Dimensions.get("window");

// =============== TIPE DATA ===============
type PhasePage = 1 | 2 | 3;

type EntryPhase1 = {
  mingguKe: number;
  tanggalCatat: string; // display
  jumlahBunga: number;
  bungaPecah: number;
  pentilMuncul: number;
};

type EntryPhase2 = {
  mingguKe: number;
  tanggalCover: string; // display
  jumlahCover: number;
  warnaLabel: string; // HEX
  estimasiPanen: string; // display
};

type EntriesState = {
  1: EntryPhase1[];
  2: EntryPhase2[];
  3: any[];
};

function mapLabelColorToHex(label: string | null | undefined): string {
  const v = (label || "").toLowerCase();
  if (v.includes("merah")) return "#E74C3C";
  if (v.includes("kuning")) return "#F1C40F";
  if (v.includes("hijau")) return "#27AE60";
  if (v.startsWith("#") && (v.length === 7 || v.length === 9)) return v;
  return "#E74C3C";
}

function hitungUmurLabel(tanggalTanam?: string): string {
  if (!tanggalTanam) return "-";
  const tanam = new Date(tanggalTanam);
  if (isNaN(tanam.getTime())) return "-";

  const now = new Date();
  let tahun = now.getFullYear() - tanam.getFullYear();
  let bulan = now.getMonth() - tanam.getMonth();
  if (bulan < 0) {
    tahun -= 1;
    bulan += 12;
  }

  if (tahun <= 0 && bulan <= 0) return "< 1 bulan";

  if (tahun === 0) return `${bulan} bulan`;
  if (bulan === 0) return `${tahun} tahun`;
  return `${tahun} tahun ${bulan} bulan`;
}

function BlankContent() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{
    tanamanId?: string;
    kode?: string;
    nama?: string;
    varietas?: string;
    tanggalTanam?: string;
    masaProduksi?: string;
    foto?: string;
  }>();

  const tanamanIdNumber = params.tanamanId ? Number(params.tanamanId) : null;

  // =============== STATUS KESEHATAN & SCAN ===============
  const [healthStatus, setHealthStatus] = useState("Healthy");
  const [healthIcon, setHealthIcon] = useState(
    "https://img.icons8.com/?size=100&id=RHLcMV5o9BSE&format=png&color=FFFFFF"
  );

  const kodeTanaman = params.kode || "-";
  const jenisTanaman = params.nama || "-";
  const umurLabel = hitungUmurLabel(params.tanggalTanam);
  const fotoUri =
    params.foto ||
    "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/NHYhiF9baz/zab148s1_expires_30_days.png";

  const handleHealthButton = () => {
    // toggle status di UI (biar button-nya hidup)
    if (healthStatus === "Healthy") {
      setHealthStatus("Sick");
      setHealthIcon(
        "https://img.icons8.com/?size=100&id=wpdhdEylVP2q&format=png&color=FFFFFF"
      );
    } else {
      setHealthStatus("Healthy");
      setHealthIcon(
        "https://img.icons8.com/?size=100&id=RHLcMV5o9BSE&format=png&color=FFFFFF"
      );
    }

    // ⬇️ PENTING: kirim tanamanId + info ke /scan
    router.push({
      pathname: "/scan",
      params: {
        tanamanId: params.tanamanId || "",
        kode: kodeTanaman,
        nama: jenisTanaman,
        foto: fotoUri,
      },
    });
  };

  // =============== STATE SIKLUS ===============
  const [activePage, setActivePage] = useState<PhasePage>(1);
  const [modalVisible, setModalVisible] = useState(false);
  const [entries, setEntries] = useState<EntriesState>({ 1: [], 2: [], 3: [] });
  const [page3Checked, setPage3Checked] = useState<{ [index: number]: boolean }>(
    {}
  );
  const [loadingSiklus, setLoadingSiklus] = useState(true);

  // =============== STATE MEDICAL HISTORY ===============
  const [medicalHistory, setMedicalHistory] = useState<MedicalHistoryRow[]>([]);
  const [loadingMedical, setLoadingMedical] = useState(false);

  // =============== STATE MODAL ===============
  const [dateInput, setDateInput] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [text1, setText1] = useState("");
  const [text2, setText2] = useState("");
  const [text3, setText3] = useState("");
  const [color, setColor] = useState("#E74C3C");

  const colorOptions = [
    "#E74C3C",
    "#F1C40F",
    "#27AE60",
    "#3498DB",
    "#9B59B6",
    "#F39C12",
    "#1ABC9C",
    "#7F8C8D",
  ];

  // =============== HELPERS TANGGAL ===============
  const formatDateDisplay = (date: Date | string) => {
    const d = new Date(date);
    const day = d.getDate();
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const month = monthNames[d.getMonth()];
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  };

  // untuk API (YYYY-MM-DD)
  const formatDateForApi = (date: Date | string) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = `${d.getMonth() + 1}`.padStart(2, "0");
    const day = `${d.getDate()}`.padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // =============== FETCH FASE DARI BACKEND (PAKAI axios api) ===============
  const fetchFaseBerbunga = async () => {
    if (!tanamanIdNumber) return;
    try {
      const res = await api.get("/fase-berbunga", {
        params: { tanaman_id: tanamanIdNumber },
      });
      const raw = res.data;
      const list: any[] = raw.data || raw || [];
      console.log("Berhasil GET /fase-berbunga:", list);

      const mapped: EntryPhase1[] = list.map((item: any) => ({
        mingguKe: Number(item.minggu_ke ?? 0),
        tanggalCatat: formatDateDisplay(item.tanggal_catat),
        jumlahBunga: Number(item.jumlah_bunga ?? 0),
        bungaPecah: Number(item.bunga_pecah ?? 0),
        pentilMuncul: Number(item.pentil_muncul ?? 0),
      }));

      mapped.sort((a, b) => a.mingguKe - b.mingguKe);
      setEntries((prev) => ({ ...prev, 1: mapped }));
    } catch (e) {
      console.log("Error fetchFaseBerbunga:", e);
    }
  };

  const fetchFaseBerbuah = async () => {
    if (!tanamanIdNumber) return;
    try {
      const res = await api.get("/fase-berbuah", {
        params: { tanaman_id: tanamanIdNumber },
      });
      const raw = res.data;
      const list: any[] = raw.data || raw || [];
      console.log("Berhasil GET /fase-berbuah:", list);

      const mapped: EntryPhase2[] = list.map((item: any) => ({
        mingguKe: Number(item.minggu_ke ?? 0),
        tanggalCover: formatDateDisplay(
          item.tanggal_cover || item.tanggal_catat
        ),
        jumlahCover: Number(item.jumlah_cover ?? 0),
        warnaLabel: mapLabelColorToHex(item.warna_label),
        estimasiPanen: formatDateDisplay(
          item.estimasi_panen || item.tanggal_cover || item.tanggal_catat
        ),
      }));

      mapped.sort((a, b) => a.mingguKe - b.mingguKe);
      setEntries((prev) => ({ ...prev, 2: mapped }));
    } catch (e) {
      console.log("Error fetchFaseBerbuah:", e);
    }
  };

  // =============== FETCH MEDICAL HISTORY (PAKAI axios api) ===============
  const fetchMedicalHistory = async () => {
    if (!tanamanIdNumber) return;
    try {
      setLoadingMedical(true);

      // 1) master penyakit
      let penyakitNameById: PenyakitNameMap = {};
      try {
        const respPenyakit = await api.get("/penyakit");
        const rawP = respPenyakit.data;
        let list: any[] = [];
        if (Array.isArray(rawP)) list = rawP;
        else if (Array.isArray(rawP?.data)) list = rawP.data;
        else list = rawP || [];

        list.forEach((p) => {
          if (p.status === "sakit" && p.nama_penyakit?.trim().length > 0) {
            penyakitNameById[p.penyakit_id] = p.nama_penyakit.trim();
          }
        });
      } catch (e) {
        console.log("Gagal load master penyakit:", e);
      }

      // 2) log penyakit tanaman ini
      const resp = await api.get(
        `/tanaman/${tanamanIdNumber}/log-penyakit/history`,
        {
          params: { page: 1, page_size: 10 },
        }
      );
      const raw = resp.data;
      const historyData: HistoryApiItem[] = raw.data || raw || [];
      const rows = mapHistoryForMedicalTable(historyData, penyakitNameById);
      setMedicalHistory(rows);
    } catch (e) {
      console.log("Error fetchMedicalHistory:", e);
      setMedicalHistory([]);
    } finally {
      setLoadingMedical(false);
    }
  };

  useEffect(() => {
    const load = async () => {
      setLoadingSiklus(true);
      await fetchFaseBerbunga();
      await fetchFaseBerbuah();
      await fetchMedicalHistory();
      setLoadingSiklus(false);
    };
    load();
  }, [tanamanIdNumber]);

  // =============== ADD ENTRY (POST lewat axios api) ===============
  const handleAddEntry = async () => {
    const dateForApi = formatDateForApi(dateInput);

    try {
      if (!tanamanIdNumber) {
        alert("tanamanId tidak ditemukan.");
        return;
      }

      // hitung minggu_ke dari panjang data saat ini
      const nextWeekBerbunga = entries[1].length + 1;
      const nextWeekBerbuah = entries[2].length + 1;

      if (activePage === 1) {
        // ===== FASE BERBUNGA =====
        if (!text1.trim() || !text2.trim() || !text3.trim()) {
          alert("Lengkapi semua field fase berbunga.");
          return;
        }

        const body = {
          tanaman_id: tanamanIdNumber,
          minggu_ke: nextWeekBerbunga,
          tanggal_catat: dateForApi,
          jumlah_bunga: text1 === "-" ? 0 : Number(text1) || 0,
          bunga_pecah: text2 === "-" ? 0 : Number(text2) || 0,
          pentil_muncul: text3 === "-" ? 0 : Number(text3) || 0,
        };

        console.log("DEBUG POST /fase-berbunga body:", body);

        const res = await api.post("/fase-berbunga", body, {
          headers: {
            Accept: "application/json",
          },
        });

        const raw = res.data;
        let created: any = raw?.data || raw || {};
        console.log("Berhasil POST /fase-berbunga:", created);

        if (!created || Object.keys(created).length === 0) {
          created = body;
        }

        const newEntry: EntryPhase1 = {
          mingguKe: Number(created.minggu_ke ?? body.minggu_ke),
          tanggalCatat: formatDateDisplay(
            created.tanggal_catat || dateForApi
          ),
          jumlahBunga: Number(created.jumlah_bunga ?? body.jumlah_bunga),
          bungaPecah: Number(created.bunga_pecah ?? body.bunga_pecah),
          pentilMuncul: Number(created.pentil_muncul ?? body.pentil_muncul),
        };

        setEntries((prev) => {
          const updated = [...prev[1], newEntry].sort(
            (a, b) => a.mingguKe - b.mingguKe
          );
          return { ...prev, 1: updated };
        });
      } else if (activePage === 2) {
        // ===== FASE BERBUAH =====
        if (!text1.trim()) {
          alert("Isi jumlah buah yang di-cover.");
          return;
        }

        const jumlahCover = text1 === "-" ? 0 : Number(text1) || 0;

        const body = {
          tanaman_id: tanamanIdNumber,
          minggu_ke: nextWeekBerbuah,
          tanggal_catat: dateForApi,
          tanggal_cover: dateForApi,
          jumlah_cover: jumlahCover,
          warna_label: color,
        };

        console.log("DEBUG POST /fase-berbuah body:", body);

        const res = await api.post("/fase-berbuah", body, {
          headers: {
            Accept: "application/json",
          },
        });

        const raw = res.data;
        let berbuah: any = raw?.berbuah || raw?.data || raw || {};
        console.log("Berhasil POST /fase-berbuah:", berbuah);

        if (!berbuah || Object.keys(berbuah).length === 0) {
          berbuah = body;
        }

        const newEntry: EntryPhase2 = {
          mingguKe: Number(berbuah.minggu_ke ?? body.minggu_ke),
          tanggalCover: formatDateDisplay(
            berbuah.tanggal_cover || berbuah.tanggal_catat || dateForApi
          ),
          jumlahCover: Number(berbuah.jumlah_cover ?? body.jumlah_cover),
          warnaLabel: mapLabelColorToHex(
            berbuah.warna_label || body.warna_label
          ),
          estimasiPanen: formatDateDisplay(
            berbuah.estimasi_panen || berbuah.tanggal_cover || dateForApi
          ),
        };

        setEntries((prev) => {
          const updated = [...prev[2], newEntry].sort(
            (a, b) => a.mingguKe - b.mingguKe
          );
          return { ...prev, 2: updated };
        });
      }

      // Reset input & tutup modal
      setText1("");
      setText2("");
      setText3("");
      setColor("#E74C3C");
      setModalVisible(false);
      setShowDatePicker(false);
    } catch (err: any) {
      console.log("Error handleAddEntry:", err);

      let msg =
        activePage === 1
          ? "Gagal menyimpan data fase berbunga."
          : "Gagal menyimpan data fase berbuah.";

      const data = err?.response?.data;
      if (data?.error || data?.message) {
        msg = data.error || data.message;
      }
      alert(msg);
    }
  };

  // =============== DATA GRAFIK DINAMIS ===============
  const berbungaChartData = useMemo(() => {
    const data = entries[1];
    if (data.length === 0) {
      return {
        labels: ["W1"],
        datasets: [
          {
            data: [0],
            colors: [() => "#E74C3C"],
          },
        ],
      };
    }

    const labels: string[] = [];
    const values: number[] = [];
    const colors: (() => string)[] = [];

    data.forEach((item) => {
      labels.push(`W${item.mingguKe}`, "", "");
      values.push(item.jumlahBunga, item.bungaPecah, item.pentilMuncul);
      colors.push(
        () => "#E74C3C",
        () => "#F1C40F",
        () => "#27AE60"
      );
    });

    return {
      labels,
      datasets: [
        {
          data: values,
          colors,
        },
      ],
    };
  }, [entries[1]]);

  const siapPanenChartData = useMemo(() => {
    const data = entries[2];
    if (data.length === 0) {
      return {
        labels: ["W1"],
        datasets: [
          {
            data: [0],
            colors: [() => "#E74C3C"],
          },
        ],
      };
    }

    const labels: string[] = [];
    const values: number[] = [];
    const colors: (() => string)[] = [];

    data.forEach((item) => {
      labels.push(`W${item.mingguKe}`);
      values.push(item.jumlahCover);
      colors.push(() => item.warnaLabel || "#E74C3C");
    });

    return {
      labels,
      datasets: [
        {
          data: values,
          colors,
        },
      ],
    };
  }, [entries[2]]);

  // =============== RENDER TABEL ===============
  const renderTable = () => {
    if (loadingSiklus) {
      return (
        <View style={{ paddingVertical: 20, alignItems: "center" }}>
          <Text style={{ color: "#555" }}>Memuat data siklus...</Text>
        </View>
      );
    }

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
              <Text style={styles.tableCell}>{item.tanggalCatat}</Text>
              <Text style={styles.tableCell}>{item.jumlahBunga}</Text>
              <Text style={styles.tableCell}>{item.bungaPecah}</Text>
              <Text style={styles.tableCell}>{item.pentilMuncul}</Text>
            </View>
          ))}
          {entries[1].length === 0 && (
            <Text style={{ textAlign: "center", marginTop: 10, color: "#777" }}>
              Belum ada data fase berbunga.
            </Text>
          )}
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
              <Text style={styles.tableCell}>{item.tanggalCover}</Text>
              <Text style={styles.tableCell}>{item.jumlahCover}</Text>
              <View
                style={[
                  styles.colorBox,
                  {
                    backgroundColor: item.warnaLabel,
                    borderColor: "#000",
                    borderWidth: 1,
                  },
                ]}
              />
              <Text style={styles.tableCell}>{item.estimasiPanen}</Text>
            </View>
          ))}
          {entries[2].length === 0 && (
            <Text style={{ textAlign: "center", marginTop: 10, color: "#777" }}>
              Belum ada data fase berbuah.
            </Text>
          )}
        </>
      );
    } else if (activePage === 3) {
      return (
        <>
          <View style={styles.tableHeader}>
            <Text style={styles.tableHeaderText}>Estimasi</Text>
            <Text style={styles.tableHeaderText}>Cover</Text>
            <Text style={styles.tableHeaderText}>Label</Text>
            <Text style={styles.tableHeaderText}>Panen</Text>
          </View>
          {entries[2].map((item, i) => (
            <View key={i} style={styles.tableRow}>
              <Text style={styles.tableCell}>{item.estimasiPanen}</Text>
              <Text style={styles.tableCell}>{item.jumlahCover}</Text>
              <View
                style={[
                  styles.colorBox,
                  {
                    backgroundColor: item.warnaLabel,
                    borderColor: "#000",
                    borderWidth: 1,
                  },
                ]}
              />
              <Switch
                value={page3Checked[i] || false}
                onValueChange={(v) =>
                  setPage3Checked((prev) => ({
                    ...prev,
                    [i]: v,
                  }))
                }
              />
            </View>
          ))}
          {entries[2].length === 0 && (
            <Text style={{ textAlign: "center", marginTop: 10, color: "#777" }}>
              Belum ada data cover buah untuk panen.
            </Text>
          )}
        </>
      );
    }
  };

  // =============== MODAL ===============
  const renderModal = () => (
    <Modal
      animationType="slide"
      transparent
      visible={modalVisible}
      onRequestClose={() => {
        setModalVisible(false);
        setShowDatePicker(false);
      }}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={{ fontSize: 16, fontWeight: "bold", marginBottom: 10 }}>
            {activePage === 1 ? "Fase Berbunga" : "Fase Berbuah"}
          </Text>

          {/* TANGGAL */}
          <Text style={{ fontSize: 14, marginBottom: 5 }}>Tanggal</Text>
          <TouchableOpacity
            onPress={() => setShowDatePicker((prev) => !prev)}
            style={styles.datePickerButton}
          >
            <Text style={{ color: "#000" }}>
              {formatDateDisplay(dateInput)}
            </Text>
            <Text style={{ fontSize: 16 }}>📅</Text>
          </TouchableOpacity>

          {showDatePicker && (
            <View style={styles.calendarContainer}>
              <DateTimePicker
                value={dateInput}
                mode="date"
                display={Platform.OS === "ios" ? "inline" : "calendar"}
                onChange={(e, selected) => {
                  if (Platform.OS !== "ios") {
                    setShowDatePicker(false);
                  }
                  if (selected) setDateInput(selected);
                }}
                minimumDate={new Date(2020, 0, 1)}
                maximumDate={new Date(2035, 11, 31)}
                themeVariant="light"
              />

              {Platform.OS === "ios" && (
                <View style={styles.calendarButtonsRow}>
                  <TouchableOpacity
                    onPress={() => {
                      setShowDatePicker(false);
                    }}
                    style={[styles.calendarButton, { backgroundColor: "#FFF" }]}
                  >
                    <Text style={{ color: "#000", fontWeight: "bold" }}>
                      Batal
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => {
                      setShowDatePicker(false);
                    }}
                    style={[
                      styles.calendarButton,
                      { backgroundColor: "#000", marginLeft: 10 },
                    ]}
                  >
                    <Text style={{ color: "#FFF", fontWeight: "bold" }}>
                      Pilih
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          {/* INPUTS */}
          {activePage === 1 && (
            <>
              <Text style={{ fontSize: 14, marginBottom: 5 }}>Muncul Bunga</Text>
              <TextInput
                placeholder="Masukkan jumlah (angka) ('-' jika tidak ada)"
                value={text1}
                onChangeText={setText1}
                style={styles.input}
                keyboardType="numeric"
                returnKeyType="done"
                onSubmitEditing={() => Keyboard.dismiss()}
              />

              <Text style={{ fontSize: 14, marginBottom: 5 }}>Pecah Bunga</Text>
              <TextInput
                placeholder="Masukkan jumlah (angka) ('-' jika tidak ada)"
                value={text2}
                onChangeText={setText2}
                style={styles.input}
                keyboardType="numeric"
                returnKeyType="done"
                onSubmitEditing={() => Keyboard.dismiss()}
              />

              <Text style={{ fontSize: 14, marginBottom: 5 }}>
                Pentil Buah Pertama
              </Text>
              <TextInput
                placeholder="Masukkan jumlah (angka) ('-' jika tidak ada)"
                value={text3}
                onChangeText={setText3}
                style={styles.input}
                keyboardType="numeric"
                returnKeyType="done"
                onSubmitEditing={() => Keyboard.dismiss()}
              />
            </>
          )}

          {activePage === 2 && (
            <>
              <Text style={{ fontSize: 14, marginBottom: 5 }}>Buah di Cover</Text>
              <TextInput
                placeholder="Masukkan jumlah (angka) ('-' jika tidak ada)"
                value={text1}
                onChangeText={setText1}
                style={styles.input}
                keyboardType="numeric"
                returnKeyType="done"
                onSubmitEditing={() => Keyboard.dismiss()}
              />

              <Text style={{ marginBottom: 5 }}>Warna Label</Text>
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  marginBottom: 10,
                }}
              >
                {colorOptions.map((c) => (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setColor(c)}
                    style={[
                      styles.colorSelect,
                      {
                        backgroundColor: c,
                        borderColor: "#000",
                        borderWidth: color === c ? 3 : 1,
                      },
                    ]}
                  />
                ))}
              </View>
            </>
          )}

          {/* BUTTON BAWAH MODAL */}
          <View
            style={{ flexDirection: "row", justifyContent: "flex-end", marginTop: 10 }}
          >
            <TouchableOpacity
              onPress={() => {
                setModalVisible(false);
                setShowDatePicker(false);
              }}
              style={{
                marginRight: 10,
                backgroundColor: "#FFF",
                borderRadius: 5,
                paddingVertical: 8,
                paddingHorizontal: 14,
                borderWidth: 1,
                borderColor: "#000",
              }}
            >
              <Text style={{ color: "#000", fontWeight: "bold" }}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleAddEntry}
              style={{
                backgroundColor: "#000",
                borderRadius: 5,
                paddingVertical: 8,
                paddingHorizontal: 14,
              }}
            >
              <Text style={{ color: "#FFF", fontWeight: "bold" }}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  // =============== RENDER UTAMA ===============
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
          Plant Detail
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
        keyboardShouldPersistTaps="handled"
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
          {kodeTanaman}
        </Text>
        <Image
          source={{
            uri: fotoUri,
          }}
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
                  : {jenisTanaman}
                </Text>
              </View>
              <View style={{ flexDirection: "row", marginBottom: 8 }}>
                <Text style={{ fontSize: 14, color: "#000", width: 120 }}>
                  Umur
                </Text>
                <Text style={{ fontSize: 14, color: "#000" }}>
                  : {umurLabel}
                </Text>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={{ fontSize: 14, color: "#000", width: 120 }}>
                  Status Kesehatan
                </Text>
                <View
                  style={{
                    backgroundColor:
                      healthStatus === "Healthy"
                        ? "#7DAB00"
                        : healthStatus === "Sick"
                        ? "#D9534F"
                        : "#F0AD4E",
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

            {/* Tombol Scan di kanan */}
            <TouchableOpacity
              onPress={handleHealthButton}
              style={{
                backgroundColor: "#7DAB00",
                padding: 10,
                borderRadius: 25,
              }}
            >
              <Image
                source={{ uri: healthIcon }}
                style={{ width: 28, height: 28 }}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Grafik Fase Berbunga (DINAMIS) */}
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
              data={berbungaChartData}
              width={Math.max(width * 1.2, berbungaChartData.labels.length * 30)}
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
              style={{ flexDirection: "row", alignItems: "center", marginRight: 15 }}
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
              style={{ flexDirection: "row", alignItems: "center", marginRight: 15 }}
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

        {/* Grafik Fase Siap Panen (DINAMIS) */}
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
              data={siapPanenChartData}
              width={Math.max(width * 1.2, siapPanenChartData.labels.length * 40)}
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
        </View>

        {/* Medical History (DINAMIS) */}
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

          {loadingMedical ? (
            <View
              style={{
                paddingVertical: 16,
                alignItems: "center",
              }}
            >
              <Text>Memuat riwayat penyakit...</Text>
            </View>
          ) : medicalHistory.length === 0 ? (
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
            medicalHistory.map((item, i) => {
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
                      i === medicalHistory.length - 1 ? 0 : 1,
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
            {["Berbunga", "Berbuah", "Panen"].map((label, index) => {
              const page = (index + 1) as PhasePage;
              return (
                <TouchableOpacity
                  key={index}
                  onPress={() => setActivePage(page)}
                  style={{
                    paddingVertical: 6,
                    paddingHorizontal: 18,
                    marginHorizontal: 5,
                    borderRadius: 5,
                    backgroundColor:
                      activePage === page ? "#7DAB00" : "#EEE",
                  }}
                >
                  <Text
                    style={{
                      color: activePage === page ? "#FFF" : "#333",
                      fontWeight: "bold",
                    }}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {activePage !== 3 && (
            <TouchableOpacity
              onPress={() => {
                setDateInput(new Date());
                setShowDatePicker(true);
                setText1("");
                setText2("");
                setText3("");
                setColor("#E74C3C");
                setModalVisible(true);
              }}
              style={{
                backgroundColor: "#7DAB00",
                padding: 10,
                borderRadius: 5,
                alignSelf: "flex-end",
                marginBottom: 10,
              }}
            >
              <Text style={{ color: "#FFF", fontWeight: "bold" }}>+ Add</Text>
            </TouchableOpacity>
          )}

          <ScrollView style={{ maxHeight: 250 }}>{renderTable()}</ScrollView>
        </View>
      </ScrollView>

      {renderModal()}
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContainer: {
    backgroundColor: "#FFF",
    padding: 20,
    borderRadius: 12,
    width: "100%",
  },
  input: {
    borderWidth: 1,
    borderColor: "#CCC",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 10,
    color: "#000",
  },
  datePickerButton: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#CCC",
    borderRadius: 6,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFF",
  },
  calendarContainer: {
    borderWidth: 1,
    borderColor: "#CCC",
    borderRadius: 8,
    padding: 8,
    marginBottom: 10,
    backgroundColor: "#FFF",
  },
  calendarButtonsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 8,
  },
  calendarButton: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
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
    fontSize: 11,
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
    fontSize: 12,
    color: "#333",
  },
  colorBox: {
    flex: 1,
    height: 20,
    marginHorizontal: 5,
    borderRadius: 3,
  },
  colorSelect: {
    width: 30,
    height: 30,
    margin: 5,
    borderRadius: 5,
  },
});

export default function BlankScreen() {
  return (
    <SafeAreaProvider>
      <BlankContent />
    </SafeAreaProvider>
  );
}
