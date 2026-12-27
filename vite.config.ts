import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'brand/favicons/apple-touch-icon.png', 'brand/favicons/icon-192.png', 'brand/favicons/icon-512.png'],
      manifest: {
        id: '/',
        name: 'Homigo Care Admin',
        short_name: 'Homigo',
        description: 'Homigo Care admin console and UI/UX blueprint. Because Care Begins at Home.',
        theme_color: '#0D5C6A',
        background_color: '#F6FAFB',
        display: 'standalone',
        orientation: 'portrait-primary',
        start_url: '/',
        scope: '/',
        icons: [
          {src: '/brand/favicons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any'},
          {src: '/brand/favicons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any'},
          {src: '/brand/favicons/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable'},
          {src: '/brand/favicons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable'},
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,svg,woff2}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365},
              cacheableResponse: {statuses: [0, 200]},
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gstatic-fonts-cache',
              expiration: {maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365},
              cacheableResponse: {statuses: [0, 200]},
            },
          },
          {
            urlPattern: /\/(brand|logo-|app-icon-).*\.(png|webp|jpg|jpeg)$/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'homigo-brand-assets',
              expiration: {maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 30},
            },
          },
        ],
      },
      devOptions: {
        enabled: true,
        type: 'module',
      },
    }),
  ],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
});
