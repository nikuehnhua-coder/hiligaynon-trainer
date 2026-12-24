// Durch die Halte wischen: Finger, Maus und Trackpad; Enden der Linie, Schilder, Stau, Linienwechsel. Nirgends darf die Straße leer sein.
import { lernstand } from '../daten/lesen.mjs'
import { laden, laufen } from './gemeinsam.mjs'

const kamera = (seite) => seite.$eval('.linien-bild:not(.alt) .neu-e-mitte', (e) => new DOMMatrix(getComputedStyle(e).transform).m41)
const kopf = (seite) => seite.textContent('.halt-kicker, .fp-halt, .halt-titel')
/** Passt auf, ob irgendwo im Bild die Häuserzeile oder das Ufer fehlt */
const waechter = (seite) => seite.evaluate(() => {
  window.leer = []
  window.meiste = 0
  const luecke = (wahl) => {
    let bis = 0
    const l = [...document.querySelectorAll(wahl)].map((e) => e.getBoundingClientRect()).filter((r) => r.right > 0 && r.left < innerWidth).toSorted((a, b) => a.left - b.left)
    for (const r of l) { if (r.left > bis + 2) return Math.round(bis); bis = Math.max(bis, r.right) }
    return bis < innerWidth - 2 ? Math.round(bis) : -1
  }
  const f = () => {
    if (document.querySelector('.neu-laden.weg') && !document.querySelector('.linien-bild.alt'))
      for (const w of ['.neu-e-mitte [data-naht]', '.neu-e-strand [data-naht]', '.neu-e-hinterhaeuser [data-naht]', '.neu-e-himmel [data-naht]']) { const x = luecke(w); if (x >= 0) window.leer.push(`${w} bei ${x}`) }
    requestAnimationFrame(f)
  }
  requestAnimationFrame(f)
})
/** Finger als Zeigerereignisse in der Seite: `dx` Bildpunkte in `ms`, danach `halten` ms stehen bleiben. Die Zeitstempel sind die eines echten
 *  Fingers, wie sie das Gerät liefert: Sonst zählt mit, wie langsam der Testrechner gerade zeichnet */
const finger = (seite, { x, y = 230, dx, dy = 0, ms, halten = 0, ziel }) => seite.evaluate(async ({ x, y, dx, dy, ms, halten, ziel }) => {
  const el = (ziel && document.querySelector(ziel)) || document.elementFromPoint(x, y)
  if (ziel) { const r = el.getBoundingClientRect(); [x, y] = [r.left + r.width / 2, r.top + r.height / 2] }
  const t0 = performance.now()
  // Zeichnet die Szene das getroffene Männchen neu, schickt der Browser den Finger an das, was jetzt darunter liegt (mit echten Berührungen nachgeprüft)
  const an = (px, py) => (el.isConnected ? el : document.elementFromPoint(px, py) ?? document.body)
  const los = (art, px, py, zeit) => an(px, py).dispatchEvent(Object.defineProperty(new PointerEvent(art, { bubbles: true, cancelable: true, isPrimary: true, pointerId: 7, pointerType: 'touch', button: 0, clientX: px, clientY: py }), 'timeStamp', { value: t0 + zeit }))
  const bild = () => new Promise((f) => requestAnimationFrame(f))
  los('pointerdown', x, y, 0)
  for (let t = 0; t < ms;) { await bild(); t = Math.min(ms, t + 16); los('pointermove', x + (dx * t) / ms, y + (dy * t) / ms, t) }
  const unterwegs = new DOMMatrix(getComputedStyle(document.querySelector('.linien-bild:not(.alt) .neu-e-mitte')).transform).m41
  if (halten) await new Promise((f) => setTimeout(f, halten))
  los('pointerup', x + dx, y + dy, ms + halten + 8)
  an(x + dx, y + dy).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x + dx, clientY: y + dy }))
  return unterwegs
}, { x, y, dx, dy, ms, halten, ziel })

await laufen('wischen', 4196, ['iphone', 'd1280'], async ({ seite, bild, pruefe, geraet }) => {
  const iphone = geraet === 'iphone'
  const [b, y] = [seite.viewportSize().width, 230]
  await seite.waitForSelector('.neu-laden.weg', { state: 'attached' })
  await seite.waitForTimeout(1800)
  await waechter(seite)
  const nummer = async () => Number((await seite.evaluate(() => document.querySelector('.halt-kicker')?.textContent ?? document.querySelector('.fahrplan')?.textContent ?? '')).match(/Halt (\d+)/)?.[1])
  const start = await kamera(seite)
  const ruhe = () => seite.waitForTimeout(1300)
  /** Wartet, bis etwas stimmt: Neben anderen Abläufen zeichnet der Rechner manchmal langsamer */
  const bis = async (f) => { for (let i = 0; i < 25; i++) { if (await f()) return true; await seite.waitForTimeout(200) } return false }
  pruefe(await nummer() === 1, `Startet nicht am ersten Halt (${await kopf(seite)})`)

  // Am Anfang der Linie gibt die Straße nach und federt zurück
  let unterwegs = await finger(seite, { x: b * 0.3, y, dx: b * 0.5, ms: 220, halten: 100 })
  pruefe(unterwegs > start + 25 && unterwegs < start + 90, `Linienanfang gibt falsch nach (${Math.round(unterwegs - start)})`)
  await ruhe()
  pruefe(Math.abs(await kamera(seite) - start) < 2 && await nummer() === 1, 'Federt am Linienanfang nicht zurück')

  // Kurz und langsam: zurück. Kurz und schnell: genau ein Halt. Das Bild folgt dem Finger
  unterwegs = await finger(seite, { x: b * 0.6, y, dx: -60, ms: 400, halten: 120 })
  pruefe(Math.abs(unterwegs - start + 60) < 14, `Bild folgt dem Finger nicht (${Math.round(unterwegs - start)} statt -60)`)
  await ruhe()
  pruefe(Math.abs(await kamera(seite) - start) < 2, 'Kleines Ziehen springt nicht zurück')
  await finger(seite, { x: b * 0.6, y, dx: -90, ms: 110 })
  await ruhe()
  const eins = await kamera(seite)
  pruefe(await nummer() === 2, `Kurzer Wisch: Halt ${await nummer()} statt 2`)
  const abstand = start - eins
  pruefe(abstand > 300, `Kamera steht nicht am zweiten Halt (${abstand})`)
  await bild('1-ein-halt')

  // Kräftig: mehrere. Zweimal schnell hintereinander: jedes Mal weiter
  await finger(seite, { x: b * 0.9, y, dx: -b * 0.8, ms: iphone ? 80 : 330 })
  await ruhe(); await ruhe()
  const weit = await nummer()
  pruefe(weit >= 4 && weit <= 5, `Kräftiger Wisch: Halt ${weit}`)
  await finger(seite, { x: b * 0.3, y, dx: 90, ms: 110 })
  await seite.waitForTimeout(120)
  await finger(seite, { x: b * 0.3, y, dx: 90, ms: 110 })
  await ruhe()
  pruefe(await nummer() === weit - 2, `Zweimal schnell zurück: Halt ${await nummer()} statt ${weit - 2}`)

  // Senkrecht: nichts passiert. Wisch auf einem Schild: kein Tipp
  const vor = await kamera(seite)
  await finger(seite, { x: b * 0.5, y, dx: 14, dy: -160, ms: 160 })
  await ruhe()
  pruefe(Math.abs(await kamera(seite) - vor) < 2, 'Senkrechtes Ziehen bewegt die Straße')
  pruefe(await seite.$eval('.st-szene', (e) => getComputedStyle(e).touchAction) === 'pan-y', 'Senkrechtes Scrollen ist auf dem Bild gesperrt')
  await finger(seite, { ziel: '.linien-bild:not(.alt) .halt-schild.klickbar', x: 0, y, dx: -90, ms: 110 })
  await ruhe()
  pruefe(await nummer() === weit - 1, `Wisch auf dem Schild: Halt ${await nummer()} statt ${weit - 1}`)

  // Zurück zum Jeepney mit einem Tipp
  await seite.click(iphone ? '.halt-danach.als-knopf' : '.fp-strecke li:nth-child(1) button')
  await seite.waitForTimeout(1200)
  pruefe(await bis(async () => Math.abs(await kamera(seite) - start) < 2 && await nummer() === 1), 'Kommt mit einem Tipp nicht zum Jeepney zurück')

  if (!iphone) {
    // Maus ziehen und Trackpad waagerecht
    // (die Maus hält vor dem Loslassen an: Dann zählt nur der Weg, nicht wie schnell der Testrechner die Bewegungen zustellt)
    await seite.mouse.move(1000, y); await seite.mouse.down()
    for (let i = 1; i <= 16; i++) await seite.mouse.move(1000 - (i * abstand * 0.6) / 16, y)
    await seite.waitForTimeout(150)
    await seite.mouse.up()
    await ruhe()
    pruefe(await nummer() === 2, `Maus: Halt ${await nummer()} statt 2`)
    const rad = (r) => seite.evaluate(async (r) => {
      const t0 = performance.now()
      for (const [i, d] of [8, 24, 40, 44, 30, 18, 12, 8, 6, 4, 3, 2, 1, 1].entries()) {
        await new Promise((f) => requestAnimationFrame(f))
        document.querySelector('.st-szene').dispatchEvent(Object.defineProperty(new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaX: r * d }), 'timeStamp', { value: t0 + i * 14 }))
      }
    }, r)
    await rad(1)
    await ruhe()
    pruefe(await nummer() === 3, `Trackpad: Halt ${await nummer()} statt 3`)
    await rad(-1)
    await ruhe()
    pruefe(await nummer() === 2, `Trackpad zurück: Halt ${await nummer()} statt 2`)
  }

  // Linie wechseln: Die alte Straße bleibt stehen, bis die neue da ist; ein Ladebild ist nie zu sehen
  await seite.evaluate(() => {
    window.wechsel = { alt: 0, lade: 0 }
    const f = () => {
      if (document.querySelector('.linien-bild.alt')) window.wechsel.alt++
      const l = document.querySelector('.linien-bild:not(.alt) .neu-laden:not(.weg)')
      if (l && !document.querySelector('.linien-bild.alt')) window.wechsel.lade++
      requestAnimationFrame(f)
    }
    requestAnimationFrame(f)
  })
  await seite.click(iphone ? '.linien-chip:nth-child(3)' : '.fahrplan [aria-pressed]:nth-child(3)')
  await seite.waitForTimeout(1500)
  await bis(() => seite.evaluate(() => document.querySelectorAll('.linien-bild').length === 1))
  const w = await seite.evaluate(() => ({ ...window.wechsel, bilder: document.querySelectorAll('.linien-bild').length }))
  pruefe(w.alt > 0 && !w.lade && w.bilder === 1, `Linienwechsel: ${JSON.stringify(w)}`)
  await finger(seite, { x: b * 0.6, y, dx: -90, ms: 110 })
  await ruhe()
  pruefe(await nummer() === 2, `Nach dem Linienwechsel lässt sich nicht wischen (Halt ${await nummer()})`)
  await bild('2-andere-linie')

  // Mit langem Stau: am Stau vorbei zu früheren Halten, vor dem ersten Halt frei an ihm entlang
  await laden(seite, { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(lernstand(-21))) })
  await seite.reload()
  await seite.waitForSelector('.neu-laden.weg', { state: 'attached' })
  await seite.waitForTimeout(1500)
  if (await seite.$('.st-unterwegs')) { await seite.mouse.click(b / 2, y); await seite.waitForTimeout(700) }
  await waechter(seite)
  await seite.waitForTimeout(1500)
  const bei = await nummer()
  await bild('3-stau')
  await finger(seite, { x: b * 0.3, y, dx: 90, ms: 110 })
  await ruhe()
  const weg = await nummer()
  pruefe(bei > 1 ? weg === bei - 1 : !!(await seite.$('.st-ansehen:has-text("Zum Jeepney")')), `Am Stau entlang nach links: Halt ${bei} → ${weg}`)
  await bild('4-am-stau')
  await seite.click('.st-ansehen')
  await seite.waitForTimeout(1200)
  pruefe(await bis(async () => await nummer() === bei && !(await seite.$('.st-ansehen:has-text("Zum Jeepney")'))), 'Kommt vom Stau nicht zum Jeepney zurück')
  await finger(seite, { x: b * 0.7, y, dx: -90, ms: 110 })
  await ruhe()
  pruefe(await nummer() === bei + 1, `Vom Stau aus nach rechts: Halt ${await nummer()}`)
  const leer = await seite.evaluate(() => [...new Set(window.leer)])
  pruefe(!leer.length, `Leere Stellen: ${leer.slice(0, 4).join(', ')}`)
})
