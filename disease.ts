// app/disease.ts
import api from "./api";

// tipe hasil yang dipakai di scan + hasil_deteksi
export type DiseaseResult = {
  status: string;
  nama_penyakit?: string;
  gejala_terdeteksi?: string[];
  saran_perawatan?: string;
  catatan?: string;
  tanaman_id?: number;
  saved_log_penyakit_id?: string;
  simpan?: boolean;
};

/**
 * Kirim foto ke /ai/detect-penyakit
 * @param imageUri uri file gambar
 * @param tanamanId id tanaman yg sedang discan
 * @param simpan apakah mau disimpan ke history (true/false)
 */
export async function detectDisease(
  imageUri: string,
  tanamanId: number,
  simpan: boolean = true
): Promise<DiseaseResult> {
  const formData = new FormData();

  // ⚠️ PENTING:
  // backend minta nama field = "image"
  // sebelumnya "file" -> bikin error:
  // "Field file 'image' tidak ditemukan di multipart form"
  formData.append("image", {
    uri: imageUri,
    name: "leaf.jpg",
    type: "image/jpeg",
  } as any);

  // kirim tanaman_id & flag simpan
  formData.append("tanaman_id", String(tanamanId));
  formData.append("simpan", simpan ? "true" : "false");

  console.log(
    "Mulai detectDisease, imageUri:",
    imageUri,
    "tanamanId:",
    tanamanId
  );

  const res = await api.post("/ai/detect-penyakit", formData, {
    headers: {
      // di React Native sebenernya tanpa ini juga bisa,
      // tapi gpp kita set eksplisit
      "Content-Type": "multipart/form-data",
      Accept: "application/json",
    },
  });

  console.log("Response raw /ai/detect-penyakit:", res.data);

  const data = res.data;

  // BE kadang bungkus di "result", kadang langsung
  const payload = data.result ? data.result : data;

  const result: DiseaseResult = {
    status: payload.status,
    nama_penyakit: payload.nama_penyakit,
    gejala_terdeteksi: payload.gejala_terdeteksi || [],
    saran_perawatan: payload.saran_perawatan,
    catatan: payload.catatan,
    tanaman_id: data.tanaman_id ?? payload.tanaman_id,
    saved_log_penyakit_id:
      data.saved_log_penyakit_id ?? payload.saved_log_penyakit_id,
    simpan: data.simpan ?? payload.simpan,
  };

  console.log("Mapped DiseaseResult:", result);
  return result;
}
