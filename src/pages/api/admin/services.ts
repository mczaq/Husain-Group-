import type { APIRoute } from "astro";
import crypto from "node:crypto";
import { getContent, saveContent } from "../../../lib/content";
import { SERVICE_ICONS, type ServiceIcon } from "../../../data/site";

const coerceIcon = (v: string): ServiceIcon =>
  (SERVICE_ICONS as readonly string[]).includes(v) ? (v as ServiceIcon) : "banner";

export const POST: APIRoute = async ({ request, redirect }) => {
  const form = await request.formData();
  const title = String(form.get("title") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const icon = coerceIcon(String(form.get("icon") ?? ""));

  if (!title) {
    return redirect(`/admin?err=${encodeURIComponent("Nama layanan wajib diisi.")}#layanan`);
  }

  const content = await getContent();
  const services = [...content.services, { id: crypto.randomUUID(), title, description, icon }];
  await saveContent({ services });

  return redirect("/admin?ok=service#layanan");
};
