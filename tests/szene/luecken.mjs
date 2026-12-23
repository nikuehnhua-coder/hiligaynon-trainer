// Sucht in der Straßen-Szene nach unfertigen Stellen: jede Station und jede Fahrt dazwischen, Desktop und iPhone.
//   node tests/szene/luecken.mjs [linie …]        (Testserver muss laufen; Adresse über URL_SZENE)
// Gesucht werden: Löcher (Stellen ohne Zeichnung), lange schnurgerade Schrägen in Ufer und Feldern, große einfarbige
// Flächen unterhalb der Straße und harte senkrechte Kanten (abgeschnittene Teile, Nähte).
import { chromium } from 'playwright'

const BASIS = process.env.URL_SZENE ?? 'http://localhost:5173'
const SEITE = `${BASIS}/strasse-prototyp/neu/`
const linien = process.argv.slice(2).map(Number).filter(Boolean)
const GROESSEN = [['Desktop', 1280, 470], ['iPhone', 390, 430]]

/** Läuft in der Seite: Bild und Zeichnung auswerten */
async function auswerten({ bild, loch }) {
  const lade = async (b64) => {
    const b = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob())
    const c = new OffscreenCanvas(b.width, b.height)
    const k = c.getContext('2d', { willReadFrequently: true })
    k.drawImage(b, 0, 0)
    return k.getImageData(0, 0, b.width, b.height)
  }
  const strasse = document.querySelector('.neu-e-mitte > svg:last-child')
  const s = strasse.getBoundingClientRect().height / strasse.viewBox.baseVal.height
  const boden = strasse.getBoundingClientRect().bottom // y = MAUER + 12 = -16
  const y = (einheit) => Math.round(boden + (einheit + 16) * s)
  const funde = []
  const [B, H] = [innerWidth, innerHeight]
  // 1. Löcher: Himmel ist ausgeblendet, dahinter liegt Magenta
  {
    const { data } = await lade(loch)
    let [n, x0, x1, y0, y1] = [0, B, 0, H, 0]
    for (let j = y(-118); j < H; j++) for (let i = 0; i < B; i++) {
      const k = (j * B + i) * 4
      if (data[k] > 240 && data[k + 1] < 20 && data[k + 2] > 240) { n++; x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j) }
    }
    if (n > 3) funde.push(['Loch', `${n} Punkte bei x ${x0}–${x1}, y ${y0}–${y1}`])
  }
  // 2. Lange gerade Schrägen: Ufer und Felder bestehen aus vielen kurzen Stücken, ein langes Stück ist ein Fehler
  for (const p of document.querySelectorAll('.neu-e-strand path')) {
    if (p.closest('[data-gerade]')) continue
    const d = p.getAttribute('d')
    if (!d || d.length < 200) continue
    let alt = null
    let m0 = null
    for (const t of d.matchAll(/([MLQqhvHVzaAtTcC])([^MLQqhvHVzaAtTcC]*)/g)) {
      const z = t[2].trim().split(/[\s,]+/).map(Number)
      if (t[1] === 'M' || t[1] === 'L') {
        if (t[1] === 'L' && alt) {
          const [dx, dy] = [z[0] - alt[0], z[1] - alt[1]]
          if (Math.abs(dx) > 70 && Math.abs(dy) > 5) {
            const m = p.getScreenCTM()
            const q = (a) => [m.a * a[0] + m.c * a[1] + m.e, m.b * a[0] + m.d * a[1] + m.f]
            const [a, b] = [q(alt), q(z)]
            const ein = [0.1, 0.3, 0.5, 0.7, 0.9].some((u) => { const [x, yy] = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; return x > 0 && x < B && yy > 0 && yy < H })
            if (ein && !funde.some((f) => f[0] === 'gerade Schräge')) funde.push(['gerade Schräge', `${Math.round(Math.abs(dx))} Einheiten bei x ${Math.round(Math.max(0, Math.min(a[0], b[0])))}`])
          }
        }
        alt = z
        m0 = t[1] === 'M' ? z : m0
      } else alt = t[1] === 'z' ? m0 : null
    }
  }
  // 3. Große einfarbige Rechtecke und 4. harte senkrechte Kanten unterhalb der Straße
  {
    const { data } = await lade(bild)
    const oben = y(-14)
    const R = 4
    const [sp, ze] = [Math.floor(B / R), Math.floor((H - oben) / R)]
    const farbe = (i, j) => { const k = ((oben + j) * B + i) * 4; return [data[k], data[k + 1], data[k + 2]] }
    const gleich = (a, b, t) => Math.abs(a[0] - b[0]) <= t && Math.abs(a[1] - b[1]) <= t && Math.abs(a[2] - b[2]) <= t
    const hoch = new Int32Array(sp)
    let best = [0]
    for (let j = 0; j < ze; j++) {
      for (let i = 0; i < sp; i++) {
        const c = farbe(i * R, j * R)
        const ruhig = gleich(c, farbe(i * R + 2, j * R), 3) && gleich(c, farbe(i * R, j * R + 2), 3)
        hoch[i] = !ruhig ? 0 : j && hoch[i] && gleich(c, farbe(i * R, (j - 1) * R), 3) ? hoch[i] + 1 : 1
      }
      for (let i = 0; i < sp; i++) {
        let h = hoch[i]
        const c = farbe(i * R, j * R)
        for (let q = i; q < sp && hoch[q] && gleich(c, farbe(q * R, j * R), 3); q++) {
          h = Math.min(h, hoch[q])
          const [b, hh] = [(q - i + 1) * R / s, h * R / s]
          if (b > 34 && hh > 15 && b * hh > best[0]) best = [b * hh, b, hh, i * R, oben + (j - h + 1) * R]
        }
      }
    }
    const glatt = [...document.querySelectorAll('[data-glatt]')].map((d) => d.getBoundingClientRect()).some((r) => best[3] >= r.left && best[3] <= r.right && best[4] >= r.top)
    if (best[0] > 1250 && !glatt) funde.push(['leere Fläche', `${Math.round(best[1])} × ${Math.round(best[2])} Einheiten bei x ${best[3]}, y ${best[4]}`])
    // Gegenstände (Schiffe, Geschichten, Palmen, Zuckerrohr …) dürfen gerade Kanten haben
    const dinge = [...document.querySelectorAll('[data-ding]')].map((d) => d.getBoundingClientRect()).filter((r) => r.right > 0 && r.left < B)
    let kante = [0, 0]
    for (let i = 1; i < B - 1; i++) {
      let [lauf, max] = [0, 0]
      const hier = dinge.filter((r) => i >= r.left - 2 && i <= r.right + 2)
      for (let j = 0; j < H - oben; j++) {
        lauf = gleich(farbe(i, j), farbe(i + 1, j), 14) || hier.some((r) => oben + j >= r.top - 2 && oben + j <= r.bottom + 2) ? 0 : lauf + 1
        max = Math.max(max, lauf)
      }
      if (max > kante[0]) kante = [max, i]
    }
    if (kante[0] / s > 30) funde.push(['harte Kante', `${Math.round(kante[0] / s)} hoch bei x ${kante[1]}`])
  }
  return funde
}

const br = await chromium.launch()
const s0 = await br.newPage()
await s0.goto(SEITE)
const alle = await s0.evaluate(async () => {
  const { halteMitSzene } = await import('/src/strasse/szenen.ts')
  return [1, 2, 3, 4, 5].map((l) => halteMitSzene(l).map((q) => q.ort))
})
await s0.close()
// Eine Seite je Linie und Größe: einmal laden, dann nur noch die Stelle wechseln. So bleibt der Rechner frei.
const reihen = []
let gesamt = 0
alle.forEach((orte, k) => {
  if (linien.length && !linien.includes(k + 1)) return
  for (const [g, b, h] of GROESSEN) {
    const stellen = []
    for (let i = 0; i <= orte.length - 1; i += 0.5) stellen.push({ linie: k + 1, i, g, wo: i % 1 ? `${orte[Math.floor(i)]} → ${orte[Math.floor(i) + 1]}` : orte[i] })
    // Lange Reihen teilen, damit alle Seiten etwa gleich lange zu tun haben
    for (let a = 0; a < stellen.length; a += 14) reihen.push({ b, h, stellen: stellen.slice(a, a + 14) })
    gesamt += stellen.length
  }
})
const funde = []
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let r = reihen.shift(); r; r = reihen.shift()) {
    const s = await br.newPage({ viewport: { width: r.b, height: r.h } })
    s.setDefaultTimeout(45000)
    s.on('pageerror', (e) => funde.push({ linie: 0, i: 0, g: '', wo: 'Seite', art: 'Fehler', text: e.message }))
    const q = r.stellen[0]
    await s.goto(`${SEITE}?linie=${q.linie}&still=${q.i}&halt=${Math.floor(q.i)}&zeit=12&nur=1`)
    await s.waitForSelector('.neu-laden.weg', { state: 'attached' })
    await s.addStyleTag({ content: `.neu-laden,.neu-e-vorn{display:none!important} *{animation-play-state:paused!important}
      .loch .neu-himmel,.loch .neu-abend,.loch .neu-hauch,.loch .neu-e-himmel{display:none!important} .loch .neu-rahmen,.loch .szene{background:#f0f!important}` })
    for (const a of r.stellen) {
      if (a !== q) {
        await s.evaluate((i) => { document.querySelector('.neu-rahmen').dataset.alt = '1'; window.zeigeStill(i) }, a.i)
        await s.waitForFunction(() => !document.querySelector('.neu-rahmen[data-alt]') && document.querySelector('.neu-laden.weg'))
      }
      const foto = async (loch) => {
        await s.evaluate((l) => new Promise((f) => { document.documentElement.classList.toggle('loch', l); requestAnimationFrame(() => requestAnimationFrame(f)) }), loch)
        return (await s.screenshot()).toString('base64')
      }
      const [bild, loch] = [await foto(false), await foto(true)]
      for (const [art, text] of await s.evaluate(auswerten, { bild, loch })) funde.push({ ...a, art, text })
    }
    await s.close()
  }
}))
await br.close()
funde.sort((a, b) => a.linie - b.linie || a.i - b.i || a.g.localeCompare(b.g))
for (const f of funde) console.log(`L${f.linie} ${String(f.i).padEnd(5)} ${f.g.padEnd(7)} ${f.wo}: ${f.art} – ${f.text}`)
console.log(`${gesamt} Ansichten geprüft, ${funde.length} Funde`)
process.exit(funde.length ? 1 : 0)
