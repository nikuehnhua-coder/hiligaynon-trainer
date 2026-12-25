// Künstliche Stimme für Tests: Silben aus Grundton und Obertönen, dazu leises Raumrauschen. Keine echte Aufnahme, nichts klingt.
export const RATE = 48000
let saat = 7
const zufall = () => ((saat = (saat * 16807) % 2147483647) / 2147483647) * 2 - 1
export const stille = (s, laut = 0.0008) => Float32Array.from({ length: Math.round(s * RATE) }, () => zufall() * laut)
export function silben(zahl, { laut = 0.25, hoehe = 190, rate = RATE } = {}) {
  const n = Math.round(0.2 * rate)
  const x = new Float32Array(zahl * n)
  for (let i = 0; i < x.length; i++) {
    const [k, t] = [Math.floor(i / n), i / rate]
    const f = hoehe * (1 + 0.04 * ((k % 3) - 1))
    let v = 0
    for (let h = 1; h <= 12; h++) v += Math.sin(2 * Math.PI * f * h * t) / (1 + Math.abs(h - 3 - (k % 4)))
    x[i] = (v / 3) * laut * Math.sin((Math.PI * ((i % n) + 0.5)) / n) ** 0.7 + zufall() * 0.0008
  }
  return x
}
export const rascheln = (s, laut = 0.3) => Float32Array.from({ length: Math.round(s * RATE) }, (_, i) => zufall() * laut * Math.abs(Math.sin(i / 2900)))
export function kette(...teile) {
  const x = new Float32Array(teile.reduce((a, t) => a + t.length, 0))
  let o = 0
  for (const t of teile) {
    x.set(t, o)
    o += t.length
  }
  return x
}
export function wav(x, rate = RATE) {
  const b = Buffer.alloc(44 + x.length * 2)
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16)
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34)
  b.write('data', 36); b.writeUInt32LE(x.length * 2, 40)
  x.forEach((v, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2))
  return b
}
