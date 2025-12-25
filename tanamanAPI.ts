// tanamanAPI.ts
import api from "./api";

export interface CreateTanamanPayload {
  kode_blok: string;
  nama_tanaman: string;
  varietas: string;
  tanggal_tanam: string; // format: "YYYY-MM-DD"
  masa_produksi_hari: number;
  foto_tanaman?: string;
}

// GET /tanaman -> ambil semua tanaman milik user (pakai token)
export const getTanaman = async (token: string) => {
  const res = await api.get("/tanaman", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  // backend balas: { status: "success", data: [...] }
  return res.data;
};

// POST /tanaman -> tambah tanaman baru
export const createTanaman = async (
  payload: CreateTanamanPayload,
  token: string
) => {
  const res = await api.post("/tanaman", payload, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  // backend balas: { status, message, data }
  return res.data;
};
