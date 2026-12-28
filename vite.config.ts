import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import type { ServerResponse } from 'node:http'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

/** Vorschau auf diesem Rechner (Dev-Server und `vite preview`, auch im iPhone-Simulator) ohne Ton. Der Build enthält davon nichts. */
const stummeVorschau = (): Plugin => {
  const skript = () =>
    ['tests/stumm.browser.js', ...(process.env.FERN ? ['tests/simulator/fern.browser.js'] : [])].map((d) => `<script>${readFileSync(d, 'utf8')}</script>`).join('')
  return {
    name: 'stumme-vorschau',
    apply: 'serve',
    transformIndexHtml: () => [{ tag: 'script', children: readFileSync('tests/stumm.browser.js', 'utf8'), injectTo: 'head-prepend' }],
    configurePreviewServer(server) {
      if (process.env.FERN) fernsteuerung(server)
      server.middlewares.use((anfrage, antwort, weiter) => {
        const pfad = (anfrage.url ?? '/').split('?')[0].slice(server.config.base.length - 1)
        // Offline-Speicher: andere Kennung als im Build, sonst bliebe eine alte Seite ohne diese Skripte liegen
        if (pfad === '/sw.js') {
          const kennung = createHash('md5').update(skript()).update(readFileSync(`${server.config.build.outDir}/index.html`)).digest('hex')
          antwort.setHeader('Content-Type', 'text/javascript')
          return antwort.end(readFileSync(`${server.config.build.outDir}/sw.js`, 'utf8').replace(/(url:"index\.html",revision:")[^"]*|(revision:")[^"]*(",url:"index\.html")/, (_, a, b, c) => (a ? a + kennung : b + kennung + c)))
        }
        if (pfad !== '/' && pfad !== '/index.html') return weiter()
        antwort.setHeader('Content-Type', 'text/html; charset=utf-8')
        antwort.end(readFileSync(`${server.config.build.outDir}/index.html`, 'utf8').replace('<head>', () => `<head>${skript()}`))
      })
    },
  }
}

/** Stile hinter die Intro-Fläche: Im Kopf halten sie das erste Bild auf, und der Homescreen-Start blitzt weiß. Skripte warten trotzdem auf sie. */
const stileNachIntro = (): Plugin => ({
  name: 'stile-nach-intro',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html) {
      const stile: string[] = []
      const ohne = html.replace(/\s*<link rel="stylesheet"[^>]*>/g, (s) => (stile.push(s.trim()), ''))
      if (!ohne.includes('<div id="root">')) throw new Error('index.html: <div id="root"> fehlt')
      return ohne.replace('<div id="root">', `${stile.join('')}<div id="root">`)
    },
  },
})

/** Fernsteuerung für den iPhone-Simulator (tests/simulator/fern.mjs). Nur mit FERN=1 und nur mit eigenem Kopf, den fremde Seiten nicht senden dürfen. */
function fernsteuerung(server: Parameters<Extract<Plugin['configurePreviewServer'], (...a: never[]) => unknown>>[0]) {
  let [auftrag, seite, frager]: [string | null, ServerResponse | null, ServerResponse | null] = [null, null, null]
  const geben = () => {
    if (auftrag === null || !seite || seite.destroyed) return
    seite.end(auftrag)
    ;[auftrag, seite] = [null, null]
  }
  server.middlewares.use('/__fern', (anfrage, antwort) => {
    if (anfrage.headers['x-fern'] !== '1') return antwort.writeHead(403).end()
    let text = ''
    anfrage.on('data', (d) => (text += d))
    anfrage.on('end', () => {
      if (anfrage.url === '/auftrag') {
        seite = antwort
        geben()
        // Kurz warten, dann neu fragen lassen: Verbindungen schlafender Apps bleiben sonst ewig hängen
        setTimeout(() => {
          if (seite !== antwort) return
          seite = null
          antwort.writeHead(204).end()
        }, 1500)
      } else if (anfrage.url === '/neu') {
        ;[auftrag, frager] = [text, antwort]
        antwort.on('close', () => {
          if (frager === antwort) [auftrag, frager] = [null, null]
        })
        geben()
      } else {
        frager?.end(text)
        frager = null
        antwort.end()
      }
    })
  })
}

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
            { name: 'farben', test: /[\\/](strasse[\\/]farben|intro[\\/](buehne|sonnenform|ladestand))\.ts/ }, // Intro und App brauchen sie beide
            { name: 'daten', test: /[\\/]data[\\/](?!aufnahmen[\\/]stand).*\.json/ },
            { name: 'bibliotheken', test: /node_modules/ },
          ],
        },
      },
    },
  },
  base: process.env.BASE ?? '/',
  plugins: [
    stummeVorschau(),
    stileNachIntro(),
    react(),
    VitePWA({
      registerType: 'prompt', // wann gewechselt wird, entscheidet src/aktualisierung.ts
      injectRegister: null,
      includeAssets: ['logo-sonne.svg', 'logo-sonne-32.png', 'logo-sonne-180.png'],
      manifest: {
        name: 'Hiligaynon-Trainer',
        short_name: 'Hiligaynon',
        description: 'Hiligaynon (Ilonggo) lernen – wie es heute in Iloilo und Bacolod gesprochen wird',
        lang: 'de',
        theme_color: '#fdfcf9', // wie der Anfang des Intros (DUNST in src/intro/zeichner.ts), damit der Start aus einem Guss ist
        background_color: '#fdfcf9',
        display: 'standalone',
        icons: [
          { src: 'logo-sonne-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'logo-sonne-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'logo-sonne-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: 'logo-sonne-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globIgnores: ['start/**'], // Startbilder holt iOS beim Hinzufügen selbst
        globPatterns: ['**/*.{js,css,html,svg,png,json,woff2}'],
        // Musik und Klänge werden nicht mit der App geladen, sondern beim ersten Hören oder einige Zeit nach dem Start; danach ist sie auch offline da
        runtimeCaching: [
          { urlPattern: /\/assets\/(zum-)?(lied|thema)-[^/]+\.m4a$/, handler: 'CacheFirst', options: { cacheName: 'musik', expiration: { maxEntries: 8 }, cacheableResponse: { statuses: [200] } } },
          // Klänge und Umgebung (gut 60 kleine Dateien), Platz für zwei Fassungen
          { urlPattern: /\/assets\/[^/]+\.m4a$/, handler: 'CacheFirst', options: { cacheName: 'klaenge', expiration: { maxEntries: 150 }, cacheableResponse: { statuses: [200] } } },
        ],
      },
    }),
  ],
})
