import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const fullRepo = process.env.GITHUB_REPOSITORY;
const [owner, repoName] = fullRepo ? fullRepo.split('/') : [];
const isUserSite = Boolean(owner && repoName && repoName.toLowerCase() === `${owner.toLowerCase()}.github.io`);
const base =
  process.env.VITE_BASE_PATH ??
  (repoName ? (isUserSite ? '/' : `/${repoName}/`) : './');

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'],
      manifest: {
        name: 'Misi Sandi & Isyarat — Ekspedisi Digital Gerakan Pramuka',
        short_name: 'Sandi & Isyarat',
        description:
          'Permainan edukasi petualangan digital Gerakan Pramuka untuk mempelajari sandi, isyarat, dan tanda jejak secara berjenjang (Siaga, Penggalang, Penegak, Pandega).',
        theme_color: '#2E5E4E',
        background_color: '#F5ECE0',
        display: 'standalone',
        orientation: 'portrait',
        lang: 'id',
        start_url: base,
        scope: base,
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: 'icons/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,json,woff2}'],
        runtimeCaching: [],
      },
    }),
  ],
});
