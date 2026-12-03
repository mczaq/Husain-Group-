import type { APIRoute } from "astro";
import { createUser } from "../../../lib/auth";

export const POST: APIRoute = async ({ request, redirect }) => {
  const form = await request.formData();
  const username = String(form.get("username") ?? "");
  const password = String(form.get("password") ?? "");

  try {
    await createUser(username, password);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Gagal membuat akun.";
    return redirect(`/admin?err=${encodeURIComponent(message)}#akun`);
  }

  return redirect("/admin?ok=user#akun");
};
