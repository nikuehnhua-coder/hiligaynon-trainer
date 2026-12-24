// Wie lange rechnet die Grafikkarte an einem Bild des Intros? Vergleicht die Fassungen (Dev-Server muss laufen): node tests/szene/intro-last.mjs [kraft ruhig alt]
import { chromium, webkit } from '../stumm.mjs'

const fassungen = process.argv.length > 2 ? process.argv.slice(2) : ['kraft', 'ruhig', 'alt']
for (const [name, art, optionen] of [['Chromium', chromium, { args: ['--use-angle=metal', '--enable-gpu'] }], ['WebKit', webkit, {}]]) {
  const br = await art.launch(optionen)
  for (const f of fassungen) {
    const s = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
    await s.goto(`http://localhost:5173/logo/probe.html?folge=1&zeit=12&fassung=${f}`)
    while (!(await s.evaluate(async () => (await window.stand?.(0)) === true))) await s.waitForTimeout(200)
    const werte = await s.evaluate(async () => {
      const gl = document.querySelector('#intro canvas').getContext('webgl2')
      const punkt = new Uint8Array(4)
      // 120 Bilder am Stück, damit die grobe Uhr des Browsers nicht zählt; die Farbe belegt, dass wirklich gemalt wurde
      const messen = async (von, bis) => {
        const farben = new Set()
        const a = performance.now()
        for (let i = 0; i < 120; i++) {
          await window.stand(von + ((bis - von) * i) / 120)
          gl.readPixels(gl.drawingBufferWidth >> 1, gl.drawingBufferHeight * 0.57, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, punkt)
          farben.add(punkt.join())
        }
        return `${((performance.now() - a) / 120).toFixed(2)} ms (${farben.size} Farben${gl.isContextLost() ? ', Kontext verloren' : ''}${gl.getError() ? ', Fehler' : ''})`
      }
      await messen(0, 1)
      return { strudel: await messen(-0.3, 1.4), sonne: await messen(2.2, 3.8), grafik: gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER) }
    })
    console.log(name, f, `je Bild: Strudel ${werte.strudel}, Sonne ${werte.sonne}`, werte.grafik)
    await s.close()
  }
  await br.close()
}
