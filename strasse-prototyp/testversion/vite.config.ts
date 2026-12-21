// Eigenständige Testversion der Straßen-Ansicht (als Link zum Ausprobieren auf dem iPhone).
// Bauen: npx vite build --config strasse-prototyp/testversion/vite.config.ts
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const hier = (p: string) => fileURLToPath(new URL(p, import.meta.url))

// Alles aus src/, das src/db.ts braucht (Sprache, Grammatik), bekommt stattdessen den Ersatz.
const ohneDatenbank: Plugin = {
  name: 'ohne-datenbank',
  enforce: 'pre',
  resolveId(quelle, von) {
    if (quelle === './db' && /\/src\/[^/]+$/.test(von?.replace(/\\/g, '/') ?? '')) return hier('./db-ersatz.ts')
  },
}

const seitenkopf: Plugin = {
  name: 'seitenkopf',
  transformIndexHtml: (html) =>
    html.replace(
      /<title>.*<\/title>/,
      '<title>Straßen-Ansicht Testversion</title>\n    <meta name="claude:search" content="Testversion eines Lernpfads als flache Seitenansicht: ein Jeepney fährt eine Straße mit Häusern, Läden und einem Wahrzeichen entlang. Man wählt einen der Halte auf vier Linien und löst die Fahrt zum nächsten Halt aus. Illustration im flachen Stil mit satten, gedeckten Farben." />',
    ),
}

export default defineConfig({
  root: hier('..'),
  base: './',
  plugins: [ohneDatenbank, seitenkopf, react()],
  build: {
    outDir: process.env.ZIEL ?? hier('./dist'),
    emptyOutDir: true,
    assetsInlineLimit: 0,
  },
})
