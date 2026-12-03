import type { APIRoute } from "astro";
import { getContent, saveContent } from "../../../lib/content";
import { SERVICE_ICONS, type ServiceIcon } from "../../../data/site";

const coerceIcon = (v: string): ServiceIcon =>
  (SERVICE_ICONS as readonly string[]).includes(v) ? (v as ServiceIcon) : "banner";

export const POST: APIRoute = async ({ request, redirect }) => {
  const form = await request.formData();
  const id = String(form.get("id") ?? "");
  const title = String(form.get("title") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const icon = coerceIcon(String(form.get("icon") ?? ""));

  if (!title) {
    return redirect(`/admin?err=${encodeURIComponent("Nama layanan wajib diisi.")}#layanan`);
  }

  const content = await getContent();
  const services = content.services.map((s) =>
    s.id === id ? { ...s, title, description, icon } : s,
  );
  await saveContent({ services });

  return redirect("/admin?ok=service-update#layanan");
};
