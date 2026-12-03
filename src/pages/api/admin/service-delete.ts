import type { APIRoute } from "astro";
import { getContent, saveContent } from "../../../lib/content";

export const POST: APIRoute = async ({ request, redirect }) => {
  const form = await request.formData();
  const id = String(form.get("id") ?? "");

  const content = await getContent();
  const services = content.services.filter((s) => s.id !== id);
  await saveContent({ services });

  return redirect("/admin?ok=service-del#layanan");
};
