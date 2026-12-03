import type { APIRoute } from "astro";
import crypto from "node:crypto";
import { getContent, saveContent } from "../../../lib/content";
import { saveUpload } from "../../../lib/uploads";

export const POST: APIRoute = async ({ request, redirect }) => {
  const form = await request.formData();
  const image = form.get("image");
  const label = String(form.get("label") ?? "").trim();
  const category = String(form.get("category") ?? "").trim() || "Lainnya";

  if (!(image instanceof File) || image.size === 0) {
    return redirect(`/admin?err=${encodeURIComponent("Pilih file gambar terlebih dahulu.")}#galeri`);
  }

  let imagePath: string;
  try {
    imagePath = await saveUpload(image);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Gagal mengunggah gambar.";
    return redirect(`/admin?err=${encodeURIComponent(message)}#galeri`);
  }

  const content = await getContent();
  const gallery = [
    ...content.gallery,
    { id: crypto.randomUUID(), imagePath, label: label || "Hasil Cetak", category },
  ];
  await saveContent({ gallery });

  return redirect("/admin?ok=gallery#galeri");
};
