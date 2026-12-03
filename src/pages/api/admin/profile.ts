import type { APIRoute } from "astro";
import { saveContent } from "../../../lib/content";

const field = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

export const POST: APIRoute = async ({ request, redirect }) => {
  const form = await request.formData();

  await saveContent({
    tagline: field(form, "tagline"),
    description: field(form, "description"),
    phone: field(form, "phone"),
    whatsapp: field(form, "whatsapp").replace(/[^\d]/g, ""),
    email: field(form, "email"),
    address: field(form, "address"),
    hours: field(form, "hours"),
    mapsUrl: field(form, "mapsUrl"),
    mapsEmbedUrl: field(form, "mapsEmbedUrl"),
    social: {
      instagram: field(form, "instagram"),
      facebook: field(form, "facebook"),
      tiktok: field(form, "tiktok"),
    },
  });

  return redirect("/admin?ok=profile#profil");
};
