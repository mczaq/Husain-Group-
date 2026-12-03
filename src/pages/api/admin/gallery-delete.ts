import type { APIRoute } from "astro";
import { getContent, saveContent } from "../../../lib/content";
import { deleteUpload } from "../../../lib/uploads";

export const POST: APIRoute = async ({ request, redirect }) => {
  const form = await request.formData();
  const id = String(form.get("id") ?? "");

  const content = await getContent();
  const item = content.gallery.find((g) => g.id === id);
  if (item) {
    await deleteUpload(item.imagePath);
  }
  const gallery = content.gallery.filter((g) => g.id !== id);
  await saveContent({ gallery });

  return redirect("/admin?ok=gallery-del#galeri");
};
