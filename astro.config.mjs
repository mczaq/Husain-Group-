// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // Ganti dengan domain produksi Anda (dipakai untuk sitemap & URL kanonik).
  site: 'https://www.husaingroup.co.id',

  // Mode server (SSR) agar perubahan dari panel admin langsung tayang
  // tanpa perlu build ulang. Dijalankan dengan Node.js di host yang punya
  // filesystem permanen (Railway, Render, Fly.io, VPS, dll.).
  output: 'server',
  adapter: node({ mode: 'standalone' }),

  vite: {
    plugins: [tailwindcss()],
  },
});