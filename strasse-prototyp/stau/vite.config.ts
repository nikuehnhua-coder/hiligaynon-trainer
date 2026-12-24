// Eigene Testseite für den Stau: npx vite --config strasse-prototyp/stau/vite.config.ts (Bauen: … build, Ansehen: … preview)
// Wird nie veröffentlicht. src/db.ts ist durch eine Attrappe ersetzt, darum gibt es hier keinen echten Lernstand.
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const hier = fileURLToPath(new URL('.', import.meta.url))
export default defineConfig({
  root: hier,
  base: './',
  cacheDir: `${hier}../../node_modules/.vite-stau`,
  plugins: [
    { name: 'keine-datenbank', enforce: 'pre', resolveId(quelle, von) { return von && /(^|\/)db(\.ts)?$/.test(quelle) && /\/src\/|\\src\\/.test(von) ? `${hier}keine-db.ts` : null } },
    react(),
  ],
  server: { fs: { allow: [`${hier}../..`] } },
  build: { outDir: `${hier}dist`, emptyOutDir: true, chunkSizeWarningLimit: 6000, rollupOptions: { input: [`${hier}index.html`, `${hier}bild.html`, `${hier}katalog.html`] } },
})
