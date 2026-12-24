// Macht aus einem Simulator-Video einen Bogen mit Einzelbildern:
//   xcrun simctl io booted recordVideo --codec h264 film.mp4   (mit Strg+C beenden)
//   node tests/simulator/film.mjs film.mp4 bogen.png <von s> <bis s> <Anzahl> [Breite je Bild]
import { createReadStream, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { webkit } from '../stumm.mjs'

const [film, ziel, von, bis, n, breite = 130] = process.argv.slice(2).map((a, i) => (i > 1 ? Number(a) : a))
const { size } = statSync(film)
const server = createServer((q, a) => {
  if (q.url !== '/film.mp4') return a.writeHead(200, { 'Content-Type': 'text/html' }).end('<video muted playsinline preload="auto" src="/film.mp4"></video>')
  const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range ?? '')
  const [s, e] = m ? [Number(m[1]), m[2] ? Number(m[2]) : size - 1] : [0, size - 1]
  a.writeHead(m ? 206 : 200, { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Content-Length': e - s + 1, ...(m ? { 'Content-Range': `bytes ${s}-${e}/${size}` } : {}) })
  createReadStream(film, { start: s, end: e }).pipe(a)
}).listen(0)
const br = await webkit.launch()
const s = await br.newPage()
s.setDefaultTimeout(20000)
await s.goto(`http://localhost:${server.address().port}/`)
const [bild, dauer] = await s.evaluate(async ({ von, bis, n, breite }) => {
  const v = document.querySelector('video')
  if (v.readyState < 2) await new Promise((r, x) => { v.onloadeddata = r; v.onerror = () => x(new Error('Video nicht lesbar')) })
  const h = Math.round((breite * v.videoHeight) / v.videoWidth)
  const spalten = Math.min(n, 10)
  const c = Object.assign(document.createElement('canvas'), { width: spalten * (breite + 4), height: Math.ceil(n / spalten) * (h + 16) })
  const k = c.getContext('2d')
  k.fillStyle = '#fff'
  for (let i = 0; i < n; i++) {
    const t = Math.min(v.duration - 0.02, von + ((bis - von) * i) / Math.max(1, n - 1))
    await new Promise((r) => { v.onseeked = r; v.currentTime = t })
    const [x, y] = [(i % spalten) * (breite + 4), Math.floor(i / spalten) * (h + 16)]
    k.drawImage(v, x, y, breite, h)
    k.fillText(t.toFixed(2), x + 2, y + h + 11)
  }
  return [c.toDataURL(), v.duration]
}, { von, bis, n, breite })
writeFileSync(ziel, Buffer.from(bild.split(',')[1], 'base64'))
console.log(`Film ${dauer.toFixed(1)} s, ${n} Bilder`)
await br.close()
server.close()
