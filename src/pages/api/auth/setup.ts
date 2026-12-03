import type { APIRoute } from "astro";
import {
  hasUsers,
  createUser,
  createSessionToken,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
} from "../../../lib/auth";

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  // Hanya boleh dipakai saat belum ada akun sama sekali.
  if (await hasUsers()) {
    return redirect("/admin/login");
  }

  const form = await request.formData();
  const username = String(form.get("username") ?? "");
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");

  if (password !== confirm) {
    return redirect(`/admin/setup?err=${encodeURIComponent("Konfirmasi kata sandi tidak cocok.")}`);
  }

  try {
    await createUser(username, password);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Gagal membuat akun.";
    return redirect(`/admin/setup?err=${encodeURIComponent(message)}`);
  }

  const token = await createSessionToken(username);
  cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
    secure: import.meta.env.PROD,
  });
  return redirect("/admin");
};
