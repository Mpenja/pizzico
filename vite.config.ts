import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
// where the app is served from: '/pizzico/' on GitHub Pages, '/' locally
// (PAGE=1 builds a plain web page with relative paths and no service worker)
const page = !!process.env.PAGE, base = page ? './' : (process.env.BASE_PATH ?? '/').replace(/\/?$/, '/');
export default defineConfig({
  base,
  define: { __BUILT__: JSON.stringify(process.env.BUILT ?? new Date().toISOString()), 'import.meta.env.VITE_PAGE': JSON.stringify(page ? '1' : '') },
  build: { target: 'es2020' }, worker: { format: 'es' },
  server: { host: '127.0.0.1' }, preview: { host: '127.0.0.1', port: 4173 },
  plugins: page ? [] : [VitePWA({
    registerType: 'autoUpdate', injectRegister: null,
    manifest: {
      name: 'Pizzico', short_name: 'Pizzico', description: 'Tarocchi a pizzico, the two-handed Ligurian tarot game.',
      start_url: base, scope: base, display: 'standalone', orientation: 'portrait', background_color: '#22386a', theme_color: '#22386a',
      icons: [{ src: `${base}icons/pizzico-192.png`, sizes: '192x192', type: 'image/png' }, { src: `${base}icons/pizzico-512.png`, sizes: '512x512', type: 'image/png' }, { src: `${base}icons/pizzico-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
    },
    workbox: { globPatterns: ['**/*.{js,css,html,png,webp,woff2,webmanifest,wav}'], navigateFallback: `${base}index.html` },
  })],
});
