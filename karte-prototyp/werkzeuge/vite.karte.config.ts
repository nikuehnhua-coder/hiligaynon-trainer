// Baut den Karten-Prototyp als eigenständige Seite (relative Pfade, ohne PWA) – zum Teilen als Link.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

// Die Karte braucht weder Datenbank (mit Sync-Adresse) noch Vokabeln: durch leere Attrappen ersetzen
const src = fileURLToPath(new URL('../../src/', import.meta.url))
const attrappen = fileURLToPath(new URL('./attrappen/', import.meta.url))
const ersetzt = ['db', 'vokabeln', 'grammatikDaten']
const ohneApp = {
  name: 'karte-ohne-app-daten',
  enforce: 'pre' as const,
  resolveId(quelle: string, von?: string) {
    if (!von || !quelle.startsWith('.')) return null
    const ziel = path.resolve(path.dirname(von), quelle)
    for (const n of ersetzt) if (ziel === path.join(src, n)) return path.join(attrappen, n + '.ts')
    return null
  },
}
// Schrift von Google Fonts statt eingebetteter Schriftdateien
const schrift = {
  name: 'karte-schrift',
  enforce: 'pre' as const,
  resolveId(quelle: string) {
    return quelle === '@fontsource-variable/bricolage-grotesque' ? '\0leer' : null
  },
  load(id: string) {
    return id === '\0leer' ? 'export {}' : null
  },
  transformIndexHtml(html: string) {
    return html.replace(
      '</head>',
      '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&display=swap"></head>',
    )
  },
}

export default defineConfig({
  root: fileURLToPath(new URL('..', import.meta.url)),
  base: './',
  plugins: [ohneApp, schrift, react()],
  build: {
    outDir: process.env.AUSGABE ?? fileURLToPath(new URL('../../dist-karte', import.meta.url)),
    emptyOutDir: true,
    assetsInlineLimit: 0,
  },
})
