// Zeichnet vor dem Start alles, was im Intro fliegt, einmal als kleine Bilder (im Arbeiter). Danach bewegt sie nur noch der Grafikchip (ebenen.ts).
// Jedes Strahlenbündel fliegt dieselbe Bahn: gedreht, vergrößert und als ein Bogen gebogen. Drehen und vergrößern kann der Grafikchip,
// die Biegung nicht. Darum gibt es je Bündel mehrere Formen entlang des Flugs, zwischen denen weich gewechselt wird.
import { ABEND, buendelform, BUENDEL_WERTE, GRAD_ZAHL, KLINGE_ECKEN, KLINGE_FARBE, lage, type Leinwand, morgenAn, morgenWerte, RASTET, umriss, ZEIT } from './zeichner.ts'
import { GOLD_L, GOLD_S, SICHEL } from './sonnenform.ts'

/** An diesen Stellen der Bahn (Rest des Weges) gibt es eine Form: vorn dicht, dort biegt es sich am schnellsten */
export const FORMEN = [0.93, 0.865, 0.8, 0.735, 0.67, 0.6, 0.52, 0.42, 0.31, 0.18, 0]
/** Bis zu dieser Form hat jeder der drei Strahlen eines Bündels sein eigenes Bild: Ganz vorn biegen sie sich zu verschieden für ein gemeinsames */
export const EINZELN = 5
/** Kantenlänge der Sammelbilder */
const BLATT = 2048
/** Lage und Größe in Scheibenradien, von der Mitte der Sonne aus */
export interface Vorlage { art: 'form' | 'blitz' | 'scheibe' | 'nacht' | 'morgen'; buendel: number; nr: number; /** Nur dieser Strahl des Bündels; -1: alle */ strahl: number; /** Sammelbild und Ausschnitt daraus; ohne Ausschnitt das ganze */ bild: ImageBitmap; sx?: number; sy?: number; w?: number; hoch?: number; x: number; y: number; b: number; h: number }
/** Zeitpunkte, zu denen es ein Bild des Morgenrots gibt */
export function morgenZeiten(b: number, h: number) {
  const { x, y, r } = lage(b, h)
  const weit = Math.max(Math.hypot(x, y), Math.hypot(x, h - y)) / r
  // Erst wenn es auch in der Ecke angekommen ist
  let ende = ZEIT.morgen + ZEIT.rot
  while (morgenAn(ende, weit) < 1 && ende < ZEIT.ende - 0.1) ende += 0.05
  return Array.from({ length: GRAD_ZAHL }, (_, i) => ZEIT.morgen + ((ende - ZEIT.morgen) * (i + 1)) / GRAD_ZAHL)
}

export function vorlagenZeichnen(b: number, h: number, dichte: number): Vorlage[] | null {
  const { x, y, r } = lage(b, h)
  // Erst alle Formen ausrechnen und auf Sammelbilder verteilen: Jede einzeln zu malen dauert in Safari zehnmal so lange
  interface Stueck { art: 'form' | 'blitz'; buendel: number; nr: number; strahl: number; ecken: Float32Array; x: number; y: number; px: number; w: number; hoch: number; blatt: number; sx: number; sy: number }
  const stuecke: Stueck[] = []
  const ecken = new Float32Array(BUENDEL_WERTE)
  /** Kommt diese Form ins Bild, solange sie zu sehen ist? */
  const zuSehen = (k: number, nr: number, strahl: number) => {
    for (let u = FORMEN[nr - 1] ?? FORMEN[nr]; u > (FORMEN[nr + 1] ?? 0); u -= 0.01) {
      if (RASTET[k] - u * ZEIT.flug < 0) continue
      const p = umriss(k, u, strahl).map(([px, py]) => [x + px * r, y + py * r])
      const [xs, ys] = [p.map((q) => q[0]), p.map((q) => q[1])]
      if (Math.max(...xs) > -8 && Math.min(...xs) < b + 8 && Math.max(...ys) > -8 && Math.min(...ys) < h + 8) return true
    }
    return false
  }
  const vormerken = (art: 'form' | 'blitz', k: number, nr: number, strahl: number) => {
    const u = FORMEN[nr]
    const { zahl, kasten } = buendelform(ecken, k, u, art === 'blitz' ? 2 : 1, strahl)
    // Weit vorn ist es riesig und so schnell, dass grob genügt
    const px = Math.min(r * Math.min(dichte, 2.5) * (1 + 1.2 * u), (strahl < 0 ? 640 : 420) / Math.max(kasten.x1 - kasten.x0, kasten.y1 - kasten.y0))
    const rand = 2 / px
    const [x0, y0] = [kasten.x0 - rand, kasten.y0 - rand]
    stuecke.push({ art, buendel: k, nr, strahl, ecken: ecken.slice(0, zahl * 6), x: x0, y: y0, px, w: Math.ceil((kasten.x1 + rand - x0) * px), hoch: Math.ceil((kasten.y1 + rand - y0) * px), blatt: 0, sx: 0, sy: 0 })
  }
  // Reihenfolge = was vorn liegt: Wer später kommt, fliegt näher an der Kamera
  const reihe = Array.from({ length: 8 }, (_, k) => k).sort((m, n) => RASTET[m] - RASTET[n])
  for (const k of reihe) {
    // Was vor dem ersten Bild liegt, braucht niemand
    const noetig = (nr: number, strahl: number) => nr === FORMEN.length - 1 || (RASTET[k] - FORMEN[nr + 1] * ZEIT.flug > 0 && zuSehen(k, nr, strahl))
    for (const strahl of [0, 1, 2]) for (let nr = 0; nr < EINZELN; nr++) if (noetig(nr, strahl)) vormerken('form', k, nr, strahl)
    for (let nr = EINZELN; nr < FORMEN.length; nr++) if (noetig(nr, -1)) vormerken('form', k, nr, -1)
    vormerken('blitz', k, FORMEN.length - 1, -1)
  }
  // In Zeilen auf die Blätter legen, die höchsten zuerst
  let [blatt, sx, sy, zeile] = [0, 0, 0, 0]
  for (const q of [...stuecke].sort((m, n) => n.hoch - m.hoch)) {
    if (sx + q.w > BLATT) [sx, sy, zeile] = [0, sy + zeile, 0]
    if (sy + q.hoch > BLATT) [blatt, sx, sy, zeile] = [blatt + 1, 0, 0, 0]
    Object.assign(q, { blatt, sx, sy })
    sx += q.w
    zeile = Math.max(zeile, q.hoch)
  }
  const gross = new OffscreenCanvas(BLATT, BLATT)
  const gl = (gross as unknown as Leinwand).getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: false })
  if (!gl) return null
  const p = gl.createProgram()
  for (const [art, text] of [[gl.VERTEX_SHADER, KLINGE_ECKEN], [gl.FRAGMENT_SHADER, KLINGE_FARBE]] as const) {
    const q = gl.createShader(art)!
    gl.shaderSource(q, text)
    gl.compileShader(q)
    gl.attachShader(p, q)
  }
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null
  gl.useProgram(p)
  const ort = (n: string) => gl.getUniformLocation(p, n)
  gl.uniform2f(ort('schub'), 0, 0)
  gl.uniform4f(ort('ton'), 0, 0, 0, 1)
  gl.uniform1f(ort('misch'), 0)
  gl.uniform1f(ort('deckt'), 1)
  gl.uniform2f(ort('bild'), BLATT, BLATT)
  gl.uniform2f(ort('mitte'), 0, BLATT)
  gl.uniform1f(ort('r'), 1)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  for (const [name, zahl, ab] of [['e', 2, 0], ['farbe', 4, 8]] as const) {
    const o = gl.getAttribLocation(p, name)
    gl.enableVertexAttribArray(o)
    gl.vertexAttribPointer(o, zahl, gl.FLOAT, false, 24, ab)
  }
  const blaetter = Array.from({ length: blatt + 1 }, (_, n) => {
    const meine = stuecke.filter((q) => q.blatt === n)
    const alle = new Float32Array(meine.reduce((l, q) => l + q.ecken.length, 0))
    let i = 0
    for (const q of meine)
      for (let j = 0; j < q.ecken.length; j += 6, i += 6) {
        alle.set(q.ecken.subarray(j, j + 6), i)
        alle[i] = q.sx + (q.ecken[j] - q.x) * q.px
        alle[i + 1] = q.sy + (q.ecken[j + 1] - q.y) * q.px
      }
    gl.bufferData(gl.ARRAY_BUFFER, alle, gl.STATIC_DRAW)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES, 0, i / 6)
    return gross.transferToImageBitmap()
  })
  const aus: Vorlage[] = stuecke.map(({ art, buendel, nr, strahl, x: x0, y: y0, px, w, hoch, blatt: n, sx, sy }) => ({ art, buendel, nr, strahl, bild: blaetter[n], sx, sy, w, hoch, x: x0, y: y0, b: w / px, h: hoch / px }))
  const flaeche = (w: number, hoch: number, f: (g: OffscreenCanvasRenderingContext2D) => void) => {
    const c = new OffscreenCanvas(Math.max(1, Math.round(w)), Math.max(1, Math.round(hoch)))
    f(c.getContext('2d')!)
    return c.transferToImageBitmap()
  }
  // Scheibe mit Schattensichel
  const s = Math.round(r * 2.12 * dichte)
  aus.push({
    art: 'scheibe', buendel: 0, nr: 0, strahl: -1, x: -1.06, y: -1.06, b: 2.12, h: 2.12,
    bild: flaeche(s, s, (g) => {
      const e = s / 2.12
      const kreis = (cx: number, cy: number, rr: number, f: string) => { g.fillStyle = f; g.beginPath(); g.arc((cx + 1.06) * e, (cy + 1.06) * e, rr * e, 0, Math.PI * 2); g.fill() }
      kreis(0, 0, 1, GOLD_S)
      kreis(SICHEL.x, SICHEL.y, SICHEL.r, GOLD_L)
    }),
  })
  // Ringe der Nacht, wie sie am Ende des Flugs stehen: Größer gezogen sind es genau die vom Anfang
  const nd = Math.min(dichte, 1.5)
  aus.push({
    art: 'nacht', buendel: 0, nr: 0, strahl: -1, x: -x / r, y: -y / r, b: b / r, h: h / r,
    bild: flaeche(b * nd, h * nd, (g) => {
      const weit = Math.log2(Math.hypot(b, h) / r) * 1.1 + 2.3
      // Von außen nach innen; jeder zweite Ring ist heller. Dazwischen durchsichtig
      for (let n = Math.ceil(weit); n > -3; n--) {
        g.globalCompositeOperation = (n - 1) % 2 === 0 ? 'source-over' : 'destination-out'
        g.fillStyle = '#0f4d53'
        g.beginPath()
        g.arc(x * nd, y * nd, 2 ** ((n - 2.3) / 1.1) * r * nd, 0, Math.PI * 2)
        g.fill()
      }
    }),
  })
  // Morgenrot: weiche Verläufe, dafür reichen kleine Bilder
  const w = 72
  const hoch = Math.round((w * h) / b)
  morgenZeiten(b, h).forEach((t, nr, alle) => {
    aus.push({
      art: 'morgen', buendel: 0, nr, strahl: -1, x: -x / r, y: -y / r, b: b / r, h: h / r,
      bild: flaeche(w, hoch, (g) => {
        if (nr === alle.length - 1) { g.fillStyle = ABEND; return g.fillRect(0, 0, w, hoch) }
        const d = g.createImageData(w, hoch)
        for (let j = 0, i = 0; j < hoch; j++) for (let q = 0; q < w; q++, i += 4) d.data.set(morgenWerte(t, Math.hypot(((q + 0.5) * b) / w - x, ((j + 0.5) * h) / hoch - y) / r), i)
        g.putImageData(d, 0, 0)
      }),
    })
  })
  return aus
}
