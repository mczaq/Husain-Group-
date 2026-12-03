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
├── .env.example             # contoh variabel lingkungan (AUTH_SECRET, DATA_DIR)
├── Dockerfile               # image produksi (multi-stage)
├── .dockerignore
├── railway.json             # konfigurasi deploy Railway (Docker)
├── render.yaml              # blueprint deploy Render (Docker + disk)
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

Situs memakai **SSR + penyimpanan file**, jadi harus di-deploy ke **server Node.js dengan filesystem
permanen** — bukan hosting statis, dan **bukan** serverless ber-filesystem sementara (fungsi
**Vercel** / **Netlify**), karena penyimpanan read-only/ephemeral di sana membuat admin gagal
menyimpan akun & upload.

Kunci di semua platform:

- Sediakan **volume/disk permanen** lalu arahkan env **`DATA_DIR`** ke titik mount-nya, agar
  `content.json`, `users.json`, dan folder `uploads/` tidak hilang saat deploy ulang.
- Set **`AUTH_SECRET`** (rahasia acak panjang) di produksi.

Berkas bantuan deploy sudah disertakan:

| Berkas | Fungsi |
| --- | --- |
| `Dockerfile` + `.dockerignore` | Build image produksi (dipakai Railway, Render, VPS, atau lokal). |
| `railway.json` | Konfigurasi otomatis **Railway** (build via Docker + healthcheck). |
| `render.yaml` | Blueprint otomatis **Render** (Web Service Docker + disk + `AUTH_SECRET`). |

### Railway

Railway membaca `railway.json` dan otomatis build lewat `Dockerfile`.

1. Buat project → *Deploy from GitHub repo* (hubungkan repo ini).
2. Tambah **Volume**, mount di **`/data`** (sesuai `DATA_DIR` default pada `Dockerfile`).
3. **Variables:** `AUTH_SECRET=<nilai acak panjang>`. (`PORT` diisi Railway otomatis.)
4. Deploy, lalu buka `https://<domain>/admin` untuk membuat akun admin pertama.

### Render

Render membaca `render.yaml` (Blueprint) dan menyiapkan Web Service Docker + disk + `AUTH_SECRET` otomatis.

1. **New → Blueprint**, pilih repo ini, lalu **Apply**.
2. Disk `data` otomatis di-mount ke `/data`, dan `AUTH_SECRET` dibuat otomatis.
3. Tunggu build selesai, lalu buka `https://<domain>.onrender.com/admin`.

> Disk permanen di Render hanya tersedia di **paket berbayar** (blueprint ini memakai `plan: starter`).
> Paket gratis tidak mendukung disk — tanpa disk, data admin hilang tiap deploy ulang.

### Docker (lokal atau VPS)

```bash
docker build -t husain-group-print .
docker run -d -p 4321:4321 \
  -e AUTH_SECRET=rahasia-acak-panjang \
  -v hg-data:/data \
  husain-group-print
```

Volume bernama `hg-data` menyimpan data admin agar tetap ada walau container dibuat ulang. Buka
`http://localhost:4321` dan `http://localhost:4321/admin`.

### VPS tanpa Docker

1. `npm ci` → `npm run build`.
2. Set `AUTH_SECRET` (dan `DATA_DIR` bila ingin folder data di lokasi lain).
3. Jalankan `npm run start:prod` (`node ./dist/server/entry.mjs`) di balik **PM2 / systemd**.
4. Pasang **HTTPS** lewat reverse proxy (Nginx / Caddy) dan perbarui `site` di `astro.config.mjs`
   dengan domain produksi.

> Tetap harus di hosting statis (mis. GitHub Pages)? Fitur admin berbasis server tidak akan berfungsi —
> alternatifnya memakai CMS berbasis Git (mis. Keystatic) yang menyimpan perubahan sebagai file lalu
> memicu build ulang.
