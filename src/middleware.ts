import { defineMiddleware } from "astro:middleware";
import { SESSION_COOKIE, verifySessionToken } from "./lib/auth";
import { getContent } from "./lib/content";

export const onRequest = defineMiddleware(async (context, next) => {
  const { url, cookies, redirect, locals } = context;
  const pathname = url.pathname;

  // Identitas sesi (null bila belum login / token tidak valid)
  const token = cookies.get(SESSION_COOKIE)?.value ?? null;
  const username = await verifySessionToken(token);
  locals.user = username ? { username } : null;

  // Konten situs tersedia untuk semua komponen lewat Astro.locals.content
  locals.content = await getContent();

  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");
  const isAdminApi = pathname.startsWith("/api/admin");
  const isPublicAuthPage = pathname === "/admin/login" || pathname === "/admin/setup";

  // API admin: tolak tanpa sesi
  if (isAdminApi && !username) {
    return new Response("Unauthorized", { status: 401 });
  }

  // Halaman admin (selain login/setup): arahkan ke login bila belum masuk
  if (isAdminPage && !isPublicAuthPage && !username) {
    return redirect("/admin/login");
  }

  return next();
});
