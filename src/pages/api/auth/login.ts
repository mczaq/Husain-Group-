import type { APIRoute } from "astro";
import {
  verifyUser,
  createSessionToken,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
} from "../../../lib/auth";

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const form = await request.formData();
  const username = String(form.get("username") ?? "");
  const password = String(form.get("password") ?? "");

  if (await verifyUser(username, password)) {
    const token = await createSessionToken(username);
    cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE,
      secure: import.meta.env.PROD,
    });
    return redirect("/admin");
  }

  return redirect("/admin/login?err=1");
};
