# Husain Group — Website Profil Usaha Percetakan

Website profil usaha untuk **Husain Group** (percetakan digital & offset), dibangun dengan
[Astro](https://astro.build) (mode **SSR / server**, adapter `@astrojs/node`) + [Tailwind CSS v4](https://tailwindcss.com),
berjalan di atas **Node.js**.

Situs publik berupa *one-page* yang responsif, dilengkapi **panel admin** untuk mengelola tampilan &
konten tanpa menyentuh kode — logo, warna tema, profil usaha, daftar layanan, dan galeri foto.

---

## Daftar Isi

- [Fitur](#fitur)
- [Teknologi](#teknologi)
- [Prasyarat](#prasyarat)
- [Menjalankan (pengembangan)](#menjalankan-pengembangan)
- [Menjalankan (produksi)](#menjalankan-produksi)
- [Panel Admin](#panel-admin)
- [Penyimpanan Data](#penyimpanan-data)
- [Keamanan](#keamanan)
- [Struktur Proyek](#struktur-proyek)
- [Kustomisasi Lewat Kode](#kustomisasi-lewat-kode)
- [Deploy](#deploy)

---

## Fitur

**Situs publik (`/`)**
- Bagian: Beranda (hero), Statistik, Layanan, Tentang + keunggulan + langkah pemesanan, Galeri, Kontak.
- Tombol **WhatsApp mengambang** dan **form kontak** yang mengirim pesan langsung ke WhatsApp (tanpa server email).
- Responsif (mobile-first), SEO dasar (meta, Open Graph, JSON-LD `LocalBusiness`), dan warna/logo mengikuti pengaturan admin.

**Panel admin (`/admin`)** — semua perubahan **langsung tayang** tanpa build ulang:
- **Branding & Logo** — nama usaha + unggah logo (tampil di header & footer).
- **Tema Warna** — pemilih warna geser (saturation/value + slider hue) & input kode hex; skala warna 50–950 dibuat otomatis.
- **Profil Usaha** — kontak, alamat, jam, Google Maps, media sosial, dll.
- **Layanan** — tambah / sunting / hapus layanan percetakan.
- **Galeri** — unggah foto berkategori (mis. Spanduk & Banner, Brosur & Flyer) yang bisa difilter pengunjung.
- **Akun** — kelola beberapa akun admin.
- Navigasi antar-bagian berupa **sidebar kiri sticky** dengan sorotan otomatis (scroll-spy).

---

## Teknologi

| Area | Pilihan |
| --- | --- |
| Framework | Astro 7 (mode `output: 'server'`) |
| Runtime | Node.js (adapter `@astrojs/node`, mode standalone) |
| Styling | Tailwind CSS v4 (via `@tailwindcss/vite`) |
| Bahasa | TypeScript (mode strict) |
| Penyimpanan | File JSON + file upload di folder `data/` |
| Autentikasi | Akun di `users.json` (hash `scrypt`), sesi cookie bertanda tangan HMAC |

Tanpa database & tanpa dependensi autentikasi eksternal — semua memakai modul bawaan Node.

---

## Prasyarat

- **Node.js 22.19 atau lebih baru** (disarankan LTS terbaru). Versi lebih rendah mungkin memunculkan
  peringatan `EBADENGINE` tapi tetap berjalan. Unduh dari <https://nodejs.org>.
- npm (termasuk dengan Node.js).

---

## Menjalankan (pengembangan)

```bash
npm install        # pasang dependensi
npm run dev        # server pengembangan di http://localhost:4321
```

- Situs: <http://localhost:4321>
- Panel admin: <http://localhost:4321/admin>

Saat pertama kali membuka `/admin`, Anda akan diarahkan ke halaman **Buat Akun Admin** untuk membuat
akun pertama. Setelah itu login lewat `/admin/login`.

---

## Menjalankan (produksi)

```bash
npm run build        # cek tipe (astro check) + build ke dist/
npm run start:prod   # jalankan server: node ./dist/server/entry.mjs
```

Server default di port `4321`. Ubah dengan variabel lingkungan `HOST` / `PORT`:

```bash
# PowerShell
$env:PORT=8080; npm run start:prod

# bash
PORT=8080 npm run start:prod
```

---

## Panel Admin

| Halaman | Fungsi |
| --- | --- |
| `/admin/setup` | Membuat akun admin **pertama** (hanya muncul saat belum ada akun). |
| `/admin/login` | Masuk dengan username & kata sandi. |
| `/admin` | Dashboard: Branding & Logo, Tema Warna, Profil Usaha, Layanan, Galeri, Akun. |

Rute `/admin/**` dan `/api/admin/**` dilindungi oleh middleware; tanpa sesi login akan diarahkan ke
halaman login (atau ditolak `401` untuk API).

Batas unggah gambar: **maks 5 MB**, format PNG / JPG / WEBP / GIF / SVG (SVG hanya untuk logo).

---

## Penyimpanan Data

Semua data admin disimpan di folder **`data/`** (dibuat otomatis, dan sudah di-*gitignore*):

```
data/
├── content.json     # profil, logo, tema warna, daftar layanan, daftar galeri
├── users.json       # akun admin (kata sandi di-hash scrypt + salt)
├── .auth-secret     # rahasia penanda tangan sesi (dibuat otomatis bila AUTH_SECRET kosong)
└── uploads/         # file logo & foto galeri yang diunggah
```

- **Backup** = cukup salin folder `data/`.
- **Lupa kata sandi / ingin mengulang setup** = hapus `data/users.json` (atau seluruh `data/`), lalu buka `/admin` lagi.
- **Reset tampilan ke default** = hapus `data/content.json`.
- **Penting untuk produksi:** folder `data/` harus **persisten & dapat ditulis**. Hosting serverless
  dengan filesystem sementara (mis. fungsi Vercel/Netlify) **tidak cocok** — gunakan server Node biasa
  (VPS, Railway, Render, Fly.io, dsb.).

---

## Keamanan

- Set variabel lingkungan **`AUTH_SECRET`** di produksi (lihat `.env.example`). Jika kosong, aplikasi
  membuat rahasia acak dan menyimpannya di `data/.auth-secret`.
- Jalankan di belakang **HTTPS** di produksi — cookie sesi otomatis diberi flag `Secure` saat mode produksi.
- Kata sandi tidak pernah disimpan dalam bentuk teks biasa (hash `scrypt` + salt acak per akun).
- Gunakan kata sandi yang kuat; hindari akun contoh/lemah di lingkungan nyata.

---

## Struktur Proyek

```
├── astro.config.mjs         # output: 'server' + adapter Node + plugin Tailwind
├── .env.example             # contoh variabel lingkungan (AUTH_SECRET)
├── public/favicon.svg
├── data/                    # (runtime) data admin — tidak di-commit
└── src/
    ├── data/site.ts         # nilai DEFAULT + data statis (keunggulan, statistik, nav, dll.)
    ├── styles/global.css    # warna brand, font, util (Tailwind @theme)
    ├── lib/
    │   ├── content.ts       # baca/simpan konten (data/content.json)
    │   ├── auth.ts          # akun admin + sesi cookie (scrypt + HMAC)
    │   ├── theme.ts         # buat skala warna & override CSS variable
    │   └── uploads.ts       # simpan/hapus file upload
    ├── middleware.ts        # proteksi rute admin + muat konten per-request
    ├── env.d.ts             # tipe Astro.locals (user, content)
    ├── layouts/
    │   ├── BaseLayout.astro  # kerangka situs publik + SEO + tema
    │   └── AdminLayout.astro # kerangka panel admin + tema
    ├── components/
    │   ├── Header.astro · Footer.astro · WhatsAppFloat.astro
    │   ├── admin/ColorPicker.astro        # pemilih warna geser (SV + hue + hex)
    │   └── sections/         # Hero, Stats, Services, About, Gallery, CTA, Contact
    └── pages/
        ├── index.astro       # halaman utama
        ├── admin/            # login.astro, setup.astro, index.astro (dashboard)
        ├── api/
        │   ├── auth/         # login, logout, setup
        │   └── admin/        # profile, branding, theme, services, service-update,
        │                     #   service-delete, gallery, gallery-delete, users
        └── uploads/[...file].ts  # menyajikan gambar dari data/uploads/
```

---

## Kustomisasi Lewat Kode

Sebagian besar konten diatur dari panel admin. Yang masih lewat kode:

- **Data default & konten statis** (keunggulan, statistik, langkah pemesanan, menu navigasi, serta
  nilai awal profil/layanan sebelum diubah admin): `src/data/site.ts`.
- **Font & util dasar**: `src/styles/global.css` (blok `@theme`). Warna brand/aksen sebaiknya diubah
  lewat menu **Tema Warna** di admin.

---

## Deploy

Karena situs memakai SSR + penyimpanan file, deploy ke **server Node.js** (bukan hosting statis):

1. `npm run build`
2. Salin `dist/`, `package.json`, dan dependensi produksi (`npm ci --omit=dev`) ke server.
3. Set `AUTH_SECRET`, dan pastikan folder `data/` **persisten & dapat ditulis**.
4. Jalankan `node ./dist/server/entry.mjs` (pakai **PM2 / systemd / Docker** agar tetap hidup).
5. Perbarui `site` di `astro.config.mjs` dengan domain produksi, dan pasang **HTTPS** (mis. via Nginx/Caddy).

> Butuh hosting statis (mis. GitHub Pages)? Fitur admin berbasis server tidak akan berfungsi di sana —
> alternatifnya memakai CMS berbasis Git (mis. Keystatic) yang menyimpan perubahan sebagai file lalu
> memicu build ulang.
