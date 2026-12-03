// ===========================================================================
// Lokasi penyimpanan data admin (file JSON + file upload).
//
// Secara default berada di folder `data/` pada direktori kerja aplikasi.
// Di hosting yang memakai volume / disk permanen (Railway, Render, Fly.io,
// VPS, dll.), set variabel lingkungan DATA_DIR ke titik mount volume tersebut
// agar akun admin, konten, dan upload tidak hilang saat deploy ulang.
//
//   DATA_DIR=/data node ./dist/server/entry.mjs
// ===========================================================================
import path from "node:path";

export const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(process.cwd(), "data");
