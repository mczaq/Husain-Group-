# syntax=docker/dockerfile:1

# ===========================================================================
# Image produksi untuk Husain Group (Astro SSR + adapter Node standalone).
# Dua tahap: "builder" membangun aplikasi, "runtime" hanya berisi hasil build
# + dependensi produksi sehingga image tetap ramping.
# ===========================================================================

# --- Tahap build: pasang semua dependensi lalu build (astro check + build) ---
FROM node:22-slim AS builder
WORKDIR /app

# Pasang dependensi lebih dulu agar layer-nya bisa di-cache Docker
COPY package.json package-lock.json ./
RUN npm ci

# Salin sisa kode lalu build ke dist/
COPY . .
RUN npm run build

# --- Tahap runtime: image kecil, hanya yang dibutuhkan untuk berjalan ---
FROM node:22-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production

# Hanya dependensi produksi (tanpa devDependencies)
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Hasil build dari tahap builder
COPY --from=builder /app/dist ./dist

# Folder penyimpanan data permanen (akun admin, konten, upload).
# Di Railway/Render, arahkan/mount volume ke path ini.
ENV DATA_DIR=/data
VOLUME ["/data"]

# Server Astro (adapter Node standalone) mendengarkan di sini.
# PORT biasanya diisi otomatis oleh hosting; HOST wajib 0.0.0.0 di dalam container.
ENV HOST=0.0.0.0
ENV PORT=4321
EXPOSE 4321

CMD ["node", "./dist/server/entry.mjs"]
