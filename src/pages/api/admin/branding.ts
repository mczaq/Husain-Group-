import type { APIRoute } from "astro";
import { getContent, saveContent, type SiteContent } from "../../../lib/content";
import { saveUpload, deleteUpload } from "../../../lib/uploads";

export const POST: APIRoute = async ({ request, redirect }) => {
  const form = await request.formData();
  const current = await getContent();
  const patch: Partial<SiteContent> = {};

  const siteName = String(form.get("siteName") ?? "").trim();
  if (siteName) patch.siteName = siteName;

  const removeLogo = form.get("removeLogo") === "1";
  const logo = form.get("logo");
  const hasNewLogo = logo instanceof File && logo.size > 0;

  try {
    if (hasNewLogo) {
      const newPath = await saveUpload(logo);
      if (current.logoPath) await deleteUpload(current.logoPath);
      patch.logoPath = newPath;
    } else if (removeLogo) {
      if (current.logoPath) await deleteUpload(current.logoPath);
      patch.logoPath = null;
    }
  } catch (e) {
    const message = e instanceof Error ? e.message : "Gagal mengunggah logo.";
    return redirect(`/admin?err=${encodeURIComponent(message)}#branding`);
  }

  await saveContent(patch);
  return redirect("/admin?ok=branding#branding");
};
