// Künstliches Mikrofon für die Prüfseite im Simulator (`/?review` offen): Bei jeder Aufnahme spricht nach 0,4 s eine künstliche Stimme.
//   node tests/simulator/fern.mjs @tests/simulator/einsprechen.js      danach mit echten Tipps bedienen, Safari gibt den Ton sonst nicht frei.
// Das echte Mikrofon wird nie benutzt. „Send“ legt die Dateien in window.geteilt ab, statt das Teilen-Menü zu öffnen.
const c = new AudioContext()
const ziel = c.createMediaStreamDestination()
document.addEventListener('touchend', () => c.resume(), true)
Object.defineProperty(navigator.mediaDevices, 'getUserMedia', { configurable: true, value: async () => ziel.stream.clone() })
const start = MediaRecorder.prototype.start
MediaRecorder.prototype.start = function (...a) {
  const n = Math.round(0.8 * c.sampleRate)
  const b = c.createBuffer(1, n, c.sampleRate)
  const x = b.getChannelData(0)
  for (let i = 0; i < n; i++) {
    const t = i / c.sampleRate
    let v = 0
    for (let h = 1; h < 10; h++) v += Math.sin(2 * Math.PI * 190 * h * t) / h
    x[i] = v * 0.12 * Math.sin((Math.PI * (i % (n / 4))) / (n / 4)) ** 0.7
  }
  const q = c.createBufferSource()
  q.buffer = b
  q.connect(ziel)
  q.start(c.currentTime + 0.4)
  return start.apply(this, a)
}
navigator.canShare = () => true
navigator.share = async ({ files }) => { window.geteilt = await Promise.all(files.map((f) => f.text())) }
return 'bereit'
