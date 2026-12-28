// Die Schaffnerin auf vielen Bildschirmgrößen: jeder Auftritt im Bild, nichts verdeckt; in der Einführung steht sie auf jeder Größe unverrückbar.
import { laufen } from './gemeinsam.mjs'
import { da, kommt, lage, ruhig, stelle } from '../schaffnerin-lage.mjs'

const GROESSEN = { iphone: [[390, 844], [390, 664], [360, 640], [375, 667], [375, 553], [320, 568], [440, 956], [844, 390], [667, 375]], d1280: [[1280, 800], [1024, 700], [1920, 1080], [768, 1024]] }
const AUFTRITTE = ['hallo', 'faellig', 'linie-2', 'linie-3', 'linie-4', 'linie-5', 'linie-6', 'linie-7', 'halt-0', 'halt-4', 'pause-1', 'stau-0', 'stau-2']

await laufen('schaffnerin-platz', 4197, process.env.GERAET ? [process.env.GERAET] : ['iphone', 'd1280'], async ({ kontext, pruefe, geraet, url }) => {
  // Immer drei Größen zugleich, jede in ihrem eigenen Fenster
  const offen = [...GROESSEN[geraet]]
  await Promise.all([0, 1, 2].map(async () => {
    const seite = await kontext.newPage()
    const bild = (n) => seite.screenshot({ path: `${process.env.BILDER ?? 'tests/ablauf/bilder'}/schaffnerin-platz-${n}.png` })
    for (let g = offen.shift(); g; g = offen.shift()) {
      const [b, h] = g
      const erste = g === GROESSEN[geraet][0]
      await seite.setViewportSize({ width: b, height: h })
      await seite.goto(`${url}?auftritt=einfuehrung`)
      await da(seite, 15000)
      const stellen = new Set()
      for (let i = 0; i < 6; i++) {
        await ruhig(seite)
        stellen.add(await stelle(seite))
        const f = await lage(seite)
        pruefe(!f.length, `Einführung ${i + 1} ${b}×${h}: ${f}`)
        await bild(`einfuehrung-${b}x${h}-${i + 1}`)
        if (i < 5) {
          await seite.click('.sch-weiter')
          // Auch mitten im Übergang bewegt sich nichts
          stellen.add(await stelle(seite))
          await seite.waitForTimeout(90)
          stellen.add(await stelle(seite))
        }
      }
      pruefe(stellen.size === 1, `Einführung ${b}×${h}: sie wandert (${[...stellen].join(' / ')})`)
      pruefe(!(await seite.$('.sch-ring:not(.leer)')), `${b}×${h}: heller Ausschnitt im letzten Schritt`)
      await seite.keyboard.press('Escape')
      await seite.waitForSelector('.sch', { state: 'detached' })
      pruefe(!(await seite.$eval('.strassen-pfad', (e) => e.style.transform)), `${b}×${h}: Seite bleibt verkleinert`)
      for (const a of erste ? AUFTRITTE : ['linie-4', 'stau-2']) {
        await seite.goto(`${url}?auftritt=${a}`)
        if (!(await kommt(seite, 15000))) { pruefe(false, `${a} ${b}×${h}: kommt nicht`); continue }
        await ruhig(seite)
        const f = await lage(seite)
        pruefe(!f.length, `${a} ${b}×${h}: ${f}`)
        if (erste || a === 'linie-4') await bild(`${a}-${b}x${h}`)
      }
    }
    await seite.close()
  }))
})
