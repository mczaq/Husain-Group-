import type { APIRoute } from "astro";
import { saveContent, DEFAULT_BRAND, DEFAULT_ACCENT } from "../../../lib/content";

export const POST: APIRoute = async ({ request, redirect }) => {
  const form = await request.formData();

  if (form.get("reset") === "1") {
    await saveContent({ theme: { brand: DEFAULT_BRAND, accent: DEFAULT_ACCENT } });
    return redirect("/admin?ok=theme#tema");
  }

  // sanitizeTheme() di dalam saveContent memvalidasi format hex & memberi fallback.
  await saveContent({
    theme: {
      brand: String(form.get("brand") ?? ""),
      accent: String(form.get("accent") ?? ""),
    },
  });

  return redirect("/admin?ok=theme#tema");
};
