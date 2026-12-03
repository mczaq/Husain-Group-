import type { APIRoute } from "astro";
import { promises as fs } from "node:fs";
import path from "node:path";
import { UPLOADS_DIR, CONTENT_TYPES } from "../../lib/uploads";

// Menyajikan gambar yang diunggah dari data/uploads/ (di luar folder statis).
export const GET: APIRoute = async ({ params }) => {
  const requested = params.file ?? "";
  // Cegah path traversal: hanya terima nama file datar.
  const safe = path.basename(requested);
  if (!safe || safe !== requested) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const data = await fs.readFile(path.join(UPLOADS_DIR, safe));
    const ext = path.extname(safe).slice(1).toLowerCase();
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": CONTENT_TYPES[ext] ?? "application/octet-stream",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
};
