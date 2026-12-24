// Eigene Testseite für den Stau: `npm run stau` baut und startet sie auf Port 4290, auch fürs iPhone im selben WLAN.
// Ohne TON=1 sind Dev-Server und Vorschau stumm (tests/stumm.browser.js); mit TON=1 hupt es, wenn man den Schalter „App-Ton“ anmacht.
// Wird nie veröffentlicht. src/db.ts ist durch eine Attrappe ersetzt, darum gibt es hier keinen echten Lernstand.
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const hier = fileURLToPath(new URL('.', import.meta.url))
const stumm: Plugin = {
  name: 'stumm',
  apply: 'serve',
  transformIndexHtml: () => [{ tag: 'script', children: readFileSync(`${hier}../../tests/stumm.browser.js`, 'utf8'), injectTo: 'head-prepend' }],
  configurePreviewServer(server) {
    if (process.env.TON) return
    server.middlewares.use((anfrage, antwort, weiter) => {
      const datei = (anfrage.url ?? '/').split('?')[0].replace(/\/$/, '/index.html').slice(1)
      if (!/^[a-z]+\.html$/.test(datei)) return weiter()
      antwort.setHeader('Content-Type', 'text/html; charset=utf-8')
      antwort.end(readFileSync(`${hier}dist/${datei}`, 'utf8').replace('<head>', `<head><script>${readFileSync(`${hier}../../tests/stumm.browser.js`, 'utf8')}</script>`))
    })
  },
}
export default defineConfig({
  root: hier,
  base: './',
  cacheDir: `${hier}../../node_modules/.vite-stau`,
  plugins: [
    { name: 'keine-datenbank', enforce: 'pre', resolveId(quelle, von) { return von && /(^|\/)db(\.ts)?$/.test(quelle) && /\/src\/|\\src\\/.test(von) ? `${hier}keine-db.ts` : null } },
    stumm,
    react(),
  ],
  preview: { allowedHosts: ['.local'] },
  server: { fs: { allow: [`${hier}../..`] } },
  build: { outDir: `${hier}dist`, emptyOutDir: true, chunkSizeWarningLimit: 6000, rollupOptions: { input: [`${hier}index.html`, `${hier}bild.html`, `${hier}katalog.html`] } },
})
