// ===========================================================================
// Penanganan upload gambar (logo & galeri).
// File disimpan di data/uploads/ dan disajikan lewat endpoint /uploads/[file].
// ===========================================================================
import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DATA_DIR } from "./paths";

export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

const ALLOWED: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};

export const CONTENT_TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  svg: "image/svg+xml",
};

/** Simpan sebuah File upload dan kembalikan path publiknya (/uploads/...). */
export async function saveUpload(file: File): Promise<string> {
  const ext = ALLOWED[file.type];
  if (!ext) {
    throw new Error("Tipe file tidak didukung. Gunakan PNG, JPG, WEBP, GIF, atau SVG.");
  }
  if (file.size > MAX_SIZE) {
    throw new Error("Ukuran file terlalu besar (maksimal 5 MB).");
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const name = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOADS_DIR, name), bytes);
  return `/uploads/${name}`;
}

/** Hapus file upload berdasarkan path publiknya. Aman dipanggil meski file tak ada. */
export async function deleteUpload(publicPath: string | null | undefined): Promise<void> {
  if (!publicPath || !publicPath.startsWith("/uploads/")) return;
  const name = path.basename(publicPath);
  try {
    await fs.unlink(path.join(UPLOADS_DIR, name));
  } catch {
    // sudah tidak ada — abaikan
  }
}
