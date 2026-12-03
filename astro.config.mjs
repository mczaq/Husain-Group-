// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import tailwindcss from '@tailwindcss/vite';

import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
  // Ganti dengan domain produksi Anda (dipakai untuk sitemap & URL kanonik).
  site: 'https://www.husaingroup.co.id',

  // Mode server (SSR) agar perubahan dari panel admin langsung tayang
  // tanpa perlu build ulang. Dijalankan dengan Node.js.
  output: 'server',
  adapter: vercel(),

  vite: {
    plugins: [tailwindcss()],
  },
});