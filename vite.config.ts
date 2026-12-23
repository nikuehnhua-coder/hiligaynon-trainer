import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// BASE wird beim Veröffentlichen auf GitHub Pages gesetzt (z. B. /hiligaynon-trainer/).
export default defineConfig({
  build: {
    // Bibliotheken und Wörter getrennt: nach einem Update muss nur der geänderte Teil neu geladen werden.
    // Die Szene ist ein eigener Teil, weil Strassenpfad.tsx sie nachlädt.
    chunkSizeWarningLimit: 700,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'daten', test: /[\\/]data[\\/].*\.json/ },
            { name: 'bibliotheken', test: /node_modules/ },
          ],
        },
      },
    },
  },
  base: process.env.BASE ?? '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt', // wann gewechselt wird, entscheidet src/aktualisierung.ts
      injectRegister: null,
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Hiligaynon-Trainer',
        short_name: 'Hiligaynon',
        description: 'Hiligaynon (Ilonggo) lernen – wie es heute in Iloilo und Bacolod gesprochen wird',
        lang: 'de',
        theme_color: '#0f5257',
        background_color: '#f7f2e8',
        display: 'standalone',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,json,woff2,mp3,m4a,ogg,webm}'],
      },
    }),
  ],
})
