# Husain Group — Website Profil Usaha Percetakan

Website profil usaha untuk **Husain Group** (percetakan digital & offset), dibangun dengan
[Astro](https://astro.build) (mode **SSR / server**, adapter `@astrojs/node`) + [Tailwind CSS v4](https://tailwindcss.com),
berjalan di atas Node.js.

Situs berupa *one-page* (Beranda, Layanan, Tentang, Galeri, Kontak) dengan tombol WhatsApp mengambang dan
form pemesanan yang terhubung ke WhatsApp — **plus panel admin** untuk mengelola tampilan tanpa menyentuh kode:
mengganti **logo & nama usaha**, menyunting **profil usaha** (kontak, alamat, jam, sosial media), dan
menambah/menghapus **foto galeri**.

## Prasyarat

- **Node.js 22.19 atau lebih baru** (disarankan LTS terbaru). Versi lebih rendah mungkin memunculkan
  peringatan `EBADENGINE` tapi tetap berjalan. Perbarui dari <https://nodejs.org>.
- npm (termasuk dengan Node.js).

## Menjalankan (pengembangan)

```bash
npm install        # pasang dependensi (sudah dilakukan saat setup)
npm run dev        # server pengembangan di http://localhost:4321
```

Buka <http://localhost:4321> untuk melihat situs, dan <http://localhost:4321/admin> untuk panel admin.
Saat pertama kali membuka `/admin`, Anda akan diminta **membuat akun admin pertama**.

## Menjalankan (produksi)

```bash
npm run build        # cek tipe + build ke dist/ (server Node)
npm run start:prod   # jalankan server: node ./dist/server/entry.mjs
```

Secara default server berjalan di port `4321`. Atur dengan variabel lingkungan `HOST` dan `PORT`, mis.:

```bash
# PowerShell
$env:PORT=8080; npm run start:prod
```

## Panel Admin

| Halaman | Fungsi |
| --- | --- |
| `/admin/setup` | Membuat akun admin **pertama** (hanya muncul saat belum ada akun). |
| `/admin/login` | Masuk dengan username & kata sandi. |
| `/admin` | Dashboard: kelola Branding/Logo, Profil Usaha, Galeri, dan Akun admin. |

**Fitur yang bisa diubah admin:**
- **Branding & Logo** — nama usaha dan unggah logo (PNG/JPG/WEBP/SVG, maks 5 MB). Logo tampil di header & footer; bisa dihapus untuk kembali ke teks.
- **Tema Warna** — ubah warna utama (brand) & aksen lewat color picker/preset. Skala warna 50–950 dibuat otomatis dan langsung diterapkan ke seluruh situs (tanpa build ulang).
- **Profil Usaha** — tagline, deskripsi, telepon, WhatsApp, email, alamat, jam operasional, link Google Maps, serta Instagram/Facebook/TikTok.
- **Layanan** — tambah, sunting (nama, deskripsi, ikon), dan hapus layanan percetakan. Jika semua dihapus, situs menampilkan daftar default.
- **Galeri** — unggah foto hasil cetak dengan **kategori** (mis. Spanduk & Banner, Brosur & Flyer) + keterangan, dan hapus foto. Di situs, pengunjung bisa memfilter galeri per kategori. Jika galeri kosong, situs menampilkan placeholder default.
- **Akun** — menambah akun admin lain (mendukung banyak admin).

Perubahan **langsung tayang** di situs setelah disimpan (tanpa build ulang), karena situs berjalan mode server.

### Penyimpanan data

Semua data admin disimpan di folder **`data/`** (otomatis dibuat, dan di-*gitignore*):

```
data/
├── content.json     # profil, logo, tema warna, daftar layanan, daftar galeri
├── users.json       # akun admin (kata sandi di-hash scrypt + salt)
├── .auth-secret     # rahasia penanda tangan sesi (dibuat otomatis bila AUTH_SECRET kosong)
└── uploads/         # file logo & foto galeri yang diunggah
```

- **Backup** = cukup salin folder `data/`.
- **Lupa kata sandi / ingin mengulang setup** = hapus `data/users.json` (atau seluruh `data/`), lalu buka `/admin` lagi.
- **Penting untuk produksi:** folder `data/` harus **persisten & dapat ditulis**. Hosting serverless
  dengan filesystem sementara (mis. fungsi Vercel/Netlify) **tidak cocok** — gunakan server Node biasa
  (VPS, Railway, Render, Fly.io, dsb.).

### Keamanan

- Set variabel lingkungan **`AUTH_SECRET`** di produksi (lihat `.env.example`). Jika kosong, aplikasi
  membuat rahasia acak dan menyimpannya di `data/.auth-secret`.
- Jalankan di belakang **HTTPS** di produksi — cookie sesi diberi flag `Secure` otomatis saat mode produksi.

## Struktur Proyek

```
├── astro.config.mjs        # output: 'server' + adapter Node + plugin Tailwind
├── .env.example            # contoh variabel lingkungan (AUTH_SECRET)
├── public/favicon.svg
├── data/                   # (dibuat saat runtime) data admin — tidak di-commit
└── src/
    ├── data/site.ts        # nilai DEFAULT + data statis (layanan, keunggulan, dll.)
    ├── styles/global.css    # warna brand, font, util (Tailwind @theme)
    ├── lib/
    │   ├── content.ts      # baca/simpan konten (data/content.json)
    │   ├── auth.ts         # akun admin + sesi cookie (scrypt + HMAC)
    │   ├── theme.ts        # buat skala warna & override CSS variable
    │   └── uploads.ts      # simpan/hapus file upload
    ├── middleware.ts       # proteksi rute admin + muat konten per-request
    ├── env.d.ts            # tipe Astro.locals (user, content)
    ├── layouts/
    │   ├── BaseLayout.astro # kerangka situs publik + SEO
    │   └── AdminLayout.astro # kerangka panel admin
    ├── components/          # Header, Footer, WhatsAppFloat + sections/*
    └── pages/
        ├── index.astro      # halaman utama
        ├── admin/           # login.astro, setup.astro, index.astro (dashboard)
        ├── api/
        │   ├── auth/        # login, logout, setup
        │   └── admin/       # profile, branding, theme, services, service-update,
        │                    #   service-delete, gallery, gallery-delete, users
        └── uploads/[...file].ts  # menyajikan gambar dari data/uploads/
```

## Kustomisasi lanjutan (kode)

- **Data default & konten statis** (layanan, keunggulan, statistik, langkah pemesanan, menu navigasi):
  `src/data/site.ts`.
- **Warna & font**: blok `@theme` di `src/styles/global.css`.

## Deploy

Karena situs memakai SSR + penyimpanan file, deploy ke **server Node.js** (bukan hosting statis):

1. `npm run build`
2. Salin `dist/`, `package.json`, `node_modules` (atau `npm ci --omit=dev`) ke server.
3. Set `AUTH_SECRET` dan pastikan folder `data/` persisten & dapat ditulis.
4. Jalankan `node ./dist/server/entry.mjs` (gunakan PM2/systemd/Docker agar tetap hidup).
5. Perbarui `site` di `astro.config.mjs` dengan domain produksi, dan pasang HTTPS (mis. via Nginx/Caddy).
