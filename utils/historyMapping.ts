// utils/historyMapping.ts
import dayjs from "dayjs";
import "dayjs/locale/id";

dayjs.locale("id");

// ====== TIPE DARI BACKEND (FLEKSIBEL) ======
export type HistoryApiItem = {
  log_penyakit_id: string; // UUID di backend sekarang string
  tanaman_id: number;

  status?: string | null;
  status_penyakit?: string | null;
  status_penanganan?: string | null;
  status_pengobatan?: string | null;

  tanggal_deteksi?: string | null;
  tanggal_cek?: string | null;
  created_at?: string | null;
  updated_at?: string | null;

  penyakit_id?: number | null;
  nama_penyakit?: string | null;
  penyakit_nama?: string | null;

  penyakit?: {
    penyakit_id?: number | null;
    nama_penyakit?: string | null;
  } | null;

  saran_perawatan?: string | null;
  saran?: string | null;
  rekomendasi?: string | null;
  rekomendasi_perawatan?: string | null;
  catatan_perawatan?: string | null;

  // 🔥 dari backend log penyakit (path gambar daun)
  foto?: string | null;

  [key: string]: any;
};

// ====== TIPE UNTUK TABEL MEDICAL HISTORY ======
export type MedicalHistoryRow = {
  date: string;
  disease: string;
  status: "Ongoing" | "Recovered";
};

// ====== TIPE UNTUK CARD DI SCREEN HISTORY ======
export type HistoryCardItem = {
  id: string;            // log_penyakit_id
  tanamanId: number;     // tanaman_id
  tanamanName: string;   // nama tanaman
  jenis: string;         // varietas / jenis
  imageUrl: string | null;
  status: string;        // label utama: "Sehat" / "Sakit"
  tanggalCek: string;    // tanggal cek terformat
  penyakit: string;      // nama penyakit utk card
  saran: string;         // saran perawatan
};

// ====== TIPE TANAMAN UNTUK HISTORY SCREEN ======
export type TanamanApiItemBasic = {
  tanaman_id: number;
  nama_tanaman: string;
  varietas?: string;
  foto_tanaman?: string | null;
};

// Mapping: penyakit_id -> nama_penyakit
export type PenyakitNameMap = Record<number, string>;

// ====== FORMAT TANGGAL ======
export function formatTanggalId(isoDate?: string | null): string {
  if (!isoDate) return "-";
  const d = dayjs(isoDate);
  if (!d.isValid()) return "-";
  return d.format("DD MMMM YYYY");
}

// ====== HELPER: CEK STRING KAYAK ID / UUID ======
function isProbablyId(str: string): boolean {
  const s = str.trim();
  if (/^[0-9]+$/.test(s)) return true; // cuma angka
  if (/^[0-9a-f-]+$/i.test(s) && !/\s/.test(s) && s.length >= 8) return true;
  return false;
}

// ====== CARI NAMA PENYAKIT ======
export function getDiseaseName(
  item: HistoryApiItem,
  penyakitNameById?: PenyakitNameMap
): string {
  // 1) kandidat langsung dari berbagai field
  const directCandidates: (string | null | undefined)[] = [
    item.nama_penyakit,
    item.penyakit_nama,
    item.penyakit?.nama_penyakit,
  ];

  // 2) pakai mapping id -> nama dari FE kalau ada
  if (
    item.penyakit_id != null &&
    penyakitNameById &&
    penyakitNameById[item.penyakit_id]
  ) {
    directCandidates.push(penyakitNameById[item.penyakit_id]);
  }

  for (const v of directCandidates) {
    if (typeof v === "string" && v.trim().length > 0 && !isProbablyId(v)) {
      return v.trim();
    }
  }

  // 3) fallback: scan semua key yg mengandung "penyakit"
  for (const [key, value] of Object.entries(item)) {
    const k = key.toLowerCase();
    if (
      typeof value === "string" &&
      k.includes("penyakit") &&
      !k.includes("id") &&
      value.trim().length > 0 &&
      !isProbablyId(value)
    ) {
      return value.trim();
    }
  }

  return "Unknown";
}

// ====== CARI SARAN PERAWATAN ======
function getAdvice(item: HistoryApiItem): string {
  const directCandidates: (string | null | undefined)[] = [
    item.saran_perawatan,
    item.saran,
    item.rekomendasi,
    item.rekomendasi_perawatan,
    item.catatan_perawatan,
  ];

  for (const v of directCandidates) {
    if (typeof v === "string" && v.trim().length > 0) {
      return v.trim();
    }
  }

  for (const [key, value] of Object.entries(item)) {
    const k = key.toLowerCase();
    if (
      typeof value === "string" &&
      (k.includes("saran") || k.includes("rekomendasi") || k.includes("treatment")) &&
      value.trim().length > 0
    ) {
      return value.trim();
    }
  }

  return "";
}

// ====== STATUS PENGOBATAN: ONGOING / RECOVERED ======
function getTreatmentStatus(item: HistoryApiItem): "Ongoing" | "Recovered" {
  const raw =
    item.status_penanganan ||
    item.status_pengobatan ||
    item.status_penyakit ||
    item.status ||
    "";

  const v = raw.toString().toLowerCase();

  if (
    v.includes("recover") ||
    v.includes("sembuh") ||
    v.includes("selesai") ||
    v.includes("done")
  ) {
    return "Recovered";
  }

  return "Ongoing";
}

// ====== STATUS UTAMA UNTUK CARD ("Sehat"/"Sakit") ======
function getMainStatusLabel(item: HistoryApiItem): string {
  const raw = (item.status_penyakit || item.status || "").toString().toLowerCase();

  if (raw.includes("sehat") || raw === "healthy") return "Sehat";
  if (raw.includes("sakit") || raw === "sick") return "Sakit";

  const treatment = getTreatmentStatus(item);
  return treatment === "Recovered" ? "Sehat" : "Sakit";
}

// ====== MAPPING KE TABEL MEDICAL HISTORY (HASIL_DETEKSI) ======
export function mapHistoryForMedicalTable(
  list: HistoryApiItem[],
  penyakitNameById?: PenyakitNameMap
): MedicalHistoryRow[] {
  return (list || [])
    .slice()
    .sort((a, b) => {
      const ta = a.tanggal_deteksi || a.created_at || "";
      const tb = b.tanggal_deteksi || b.created_at || "";
      return ta < tb ? 1 : ta > tb ? -1 : 0;
    })
    .map((item) => {
      const dateSource =
        item.tanggal_deteksi || item.tanggal_cek || item.created_at || "";
      const diseaseRaw = getDiseaseName(item, penyakitNameById);
      const status = getTreatmentStatus(item);

      return {
        date: formatTanggalId(dateSource),
        disease: diseaseRaw,
        status,
      };
    });
}

// ====== MAPPING UNTUK LIST HISTORY SCREEN ======
export function mapHistoryForHistoryScreen(
  historyList: HistoryApiItem[],
  tanamanList: TanamanApiItemBasic[],
  penyakitNameById?: PenyakitNameMap
): HistoryCardItem[] {
  const tanamanById: Record<number, TanamanApiItemBasic> = {};
  (tanamanList || []).forEach((t) => {
    tanamanById[t.tanaman_id] = t;
  });

  return (historyList || [])
    .slice()
    .sort((a, b) => {
      const ta = a.tanggal_deteksi || a.created_at || "";
      const tb = b.tanggal_deteksi || b.created_at || "";
      return ta < tb ? 1 : ta > tb ? -1 : 0;
    })
    .map((item) => {
      const tanaman = tanamanById[item.tanaman_id];

      const tanggalSource =
        item.tanggal_deteksi || item.tanggal_cek || item.created_at || "";
      const penyakitName = getDiseaseName(item, penyakitNameById);
      const saranText = getAdvice(item);

      // 🔥 ambil foto dari LOG kalau ada, fallback ke foto_tanaman
      const logPhoto = item.foto || null;

      return {
        id: item.log_penyakit_id,
        tanamanId: item.tanaman_id,
        tanamanName: tanaman?.nama_tanaman || `Tanaman #${item.tanaman_id}`,
        jenis: tanaman?.varietas || "-",
        imageUrl: logPhoto || tanaman?.foto_tanaman || null,
        status: getMainStatusLabel(item),
        tanggalCek: formatTanggalId(tanggalSource),
        penyakit: penyakitName === "Unknown" ? "-" : penyakitName,
        saran: saranText,
      };
    });
}
