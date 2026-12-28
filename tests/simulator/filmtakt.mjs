// Liest aus einer Simulator-Aufnahme, wann welches Bild gezeigt wurde (simctl schreibt nur geänderte Bilder), und wertet jeden Flug der Startanimation aus (3 s ab dem ersten Petrol):
//   node tests/simulator/filmtakt.mjs film.mp4 [--farben]
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { webkit } from '../stumm.mjs'
const [datei] = process.argv.slice(2)
const d = readFileSync(datei)
const suchen = (a, e, pfad) => {
  for (let i = a; i < e - 8;) {
    let [n, k] = [d.readUInt32BE(i), 8]
    if (n === 1) [n, k] = [Number(d.readBigUInt64BE(i + 8)), 16]
    if (n < 8) return null
    if (d.toString('latin1', i + 4, i + 8) === pfad[0]) return pfad.length === 1 ? [i + k, i + n] : suchen(i + k, i + n, pfad.slice(1))
    i += n
  }
  return null
}
const [mdhd] = suchen(0, d.length, ['moov', 'trak', 'mdia', 'mdhd'])
const takt = d.readUInt32BE(mdhd + (d[mdhd] ? 20 : 12))
const [stts] = suchen(0, d.length, ['moov', 'trak', 'mdia', 'minf', 'stbl', 'stts'])
const zeiten = [0]
for (let i = 0; i < d.readUInt32BE(stts + 4); i++) for (let k = 0; k < d.readUInt32BE(stts + 8 + i * 8); k++) zeiten.push(zeiten.at(-1) + (d.readUInt32BE(stts + 12 + i * 8) / takt) * 1000)
zeiten.pop()
const abstaende = (von, bis) => {
  const z = zeiten.filter((t) => t >= von && t <= bis)
  return z.slice(1).map((t, i) => [t - z[i], z[i]])
}
const zeigen = (name, von, bis) => {
  const l = abstaende(von, bis)
  const ueber = (g) => l.filter(([x]) => x > g).length
  const [lang, wo] = l.reduce((a, b) => (b[0] > a[0] ? b : a), [0, 0])
  console.log(`${name} ab ${(von / 1000).toFixed(2)} s: ${((l.length * 1000) / (bis - von)).toFixed(0)} Bilder/s, über 25 ms: ${ueber(25)}, über 40: ${ueber(40)}, über 60: ${ueber(60)}, längster Abstand ${lang.toFixed(0)} ms bei ${((wo - von) / 1000).toFixed(2)} s; über 25 bei ${l.filter(([x]) => x > 25).map(([x, z]) => `${((z - von) / 1000).toFixed(2)}(${x.toFixed(0)})`).join(' ')}`)
}
// Helligkeit und Farbe über die Zeit: Der Flug beginnt, wo das Helle des Anfangs in Petrol übergeht
const server = createServer((q, a) => {
  if (q.url !== '/film.mp4') return a.writeHead(200, { 'Content-Type': 'text/html' }).end('<video muted playsinline preload="auto" src="/film.mp4"></video>')
  const [, s, e] = /bytes=(\d+)-(\d*)/.exec(q.headers.range ?? 'bytes=0-') ?? []
  const ende = e ? Number(e) : d.length - 1
  a.writeHead(206, { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${s}-${ende}/${d.length}`, 'Content-Length': ende - Number(s) + 1 })
  a.end(d.subarray(Number(s), ende + 1))
}).listen(0)
const br = await webkit.launch()
const s = await br.newPage()
await s.goto(`http://localhost:${server.address().port}/`)
await s.waitForFunction(() => document.querySelector('video').readyState >= 2, null, { timeout: 20000 })
const farben = await s.evaluate(async (ende) => {
  const v = document.querySelector('video')
  const c = Object.assign(document.createElement('canvas'), { width: 9, height: 20 })
  const g = c.getContext('2d', { willReadFrequently: true })
  const aus = []
  for (let t = 0; t < ende; t += 0.05) {
    v.currentTime = t
    await new Promise((f) => v.addEventListener('seeked', f, { once: true }))
    g.drawImage(v, 0, 0, 9, 20)
    aus.push([Math.round(t * 1000), ...g.getImageData(0, 6, 1, 1).data.slice(0, 3)])
  }
  return aus
}, zeiten.at(-1) / 1000)
await br.close()
server.close()
let zuletzt = -9999
for (const [t, r, gr, b] of farben) {
  if (!(r < 40 && gr > 45 && gr < 95 && b > 50 && b < 105 && gr > r + 25) || t - zuletzt < 4000) continue
  zuletzt = t
  zeigen('Flug', t, t + 3000)
}
if (process.argv.includes('--farben')) console.log(farben.map((f) => f.join(' ')).join('\n'))
