// Durch die Halte wischen: Finger, Maus und Trackpad; Enden der Linie, Schilder, Stau, Linienwechsel. Nirgends darf die Straße leer sein.
//   node tests/ablauf/wischen.mjs [bedienung|zwanzig|zwanzig-stau|haften]: vier unabhängige Teile. GERAET=iphone|d1280: nur eins davon.
//   Höchstens zwei Browser zugleich. Stillstand streng messen: GRENZE=700, allein und bei ruhigem Mac
import { lernstand } from '../daten/lesen.mjs'
import { laden, laufen } from './gemeinsam.mjs'

const kamera = (seite) => seite.$eval('.linien-bild:not(.alt) .neu-e-mitte', (e) => new DOMMatrix(getComputedStyle(e).transform).m41)
const kopf = (seite) => seite.textContent('.halt-kicker, .fp-halt, .halt-titel')
/** Passt auf, ob irgendwo im Bild die Häuserzeile oder das Ufer fehlt */
const waechter = (seite) => seite.evaluate(() => {
  window.leer = []
  window.leerWo = []
  window.meiste = 0
  /** Für die Fehlersuche: Stand der Kamera, gezeichneter Bereich im Bild, Halt */
  const wo = (w) => {
    const l = [...document.querySelectorAll(w)].map((e) => e.getBoundingClientRect())
    return `${w.slice(7, 13)} ${Math.round(performance.now())} ms, Kamera ${document.querySelector('.neu-e-mitte')?.style.transform.match(/-?[\d.]+/g)?.[1]}, gezeichnet ${l.length}: ${Math.round(Math.min(...l.map((r) => r.left)))} bis ${Math.round(Math.max(...l.map((r) => r.right)))}, ${(document.querySelector('.halt-kicker') ?? document.querySelector('.fahrplan'))?.textContent.match(/Halt \d+/)?.[0]}, Bilder ${document.querySelectorAll('.linien-bild').length}`
  }
  const luecke = (wahl) => {
    let bis = 0
    const l = [...document.querySelectorAll(wahl)].map((e) => e.getBoundingClientRect()).filter((r) => r.right > 0 && r.left < innerWidth).toSorted((a, b) => a.left - b.left)
    for (const r of l) { if (r.left > bis + 2) return Math.round(bis); bis = Math.max(bis, r.right) }
    return bis < innerWidth - 2 ? Math.round(bis) : -1
  }
  const f = () => {
    if (document.querySelector('.neu-laden.weg') && !document.querySelector('.linien-bild.alt'))
      for (const w of ['.neu-e-mitte [data-naht]', '.neu-e-strand [data-naht]', '.neu-e-hinterhaeuser [data-naht]', '.neu-e-himmel [data-naht]']) { const x = luecke(w); if (x >= 0) { window.leer.push(`${w} bei ${x}`); if (window.leerWo.length < 8) window.leerWo.push(wo(w)) } }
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
  const bild = () => new Promise((f) => setTimeout(f, 16)) // wie ein echter Finger: wartet nicht auf langsame Bilder
  los('pointerdown', x, y, 0)
  for (let t = 0; t < ms;) { await bild(); t = Math.min(ms, t + 16); los('pointermove', x + (dx * t) / ms, y + (dy * t) / ms, t) }
  const unterwegs = new DOMMatrix(getComputedStyle(document.querySelector('.linien-bild:not(.alt) .neu-e-mitte')).transform).m41
  if (halten) await new Promise((f) => setTimeout(f, halten))
  los('pointerup', x + dx, y + dy, ms + halten + 8)
  an(x + dx, y + dy).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x + dx, clientY: y + dy }))
  return unterwegs
}, { x, y, dx, dy, ms, halten, ziel })

/** Alles auf Höhe der Straße (Jeepney, sein Licht, Verkehr, Schilder) läuft in jedem Bild genau mit der Häuserzeile mit, unter dem Finger und auf der Fahrt danach.
 *  Am 29.12.2026 blieb der Jeepney nach dem Loslassen am Bildschirm stehen und sprang erst am Ende weg. */
async function haften({ kontext, pruefe, url, breite }) {
  for (const [wann, stunde] of [['tags', 12], ['nachts', 22]]) {
    const seite = await kontext.newPage()
    // Uhr der Seite auf eine feste Tageszeit stellen (als Text, damit die Regel gegen geänderte Grundfunktionen hier nicht greift)
    await seite.addInitScript({ content: `Date.prototype.getHours = () => ${stunde}` })
    await seite.goto(url)
    await seite.waitForSelector('.neu-laden.weg', { state: 'attached' })
    await seite.waitForTimeout(1800)
    for (const [weg, dx] of [['weg vom Jeepney', -90], ['zurück zu ihm', 90]]) {
      await seite.evaluate(() => {
        const x = (e) => new DOMMatrix(getComputedStyle(e).transform).m41
        const bild = document.querySelector('.linien-bild:not(.alt)') ?? document
        const mitte = bild.querySelector('.neu-e-mitte')
        const mit = [...bild.querySelectorAll('.neu-ebene.jeep')].map((e, i) => [i ? 'Licht des Jeepneys' : 'Jeepney', e])
        const m = window.haft = { bilder: 0, jeeps: mit.length, weit: 0, ab: {}, laeuft: true }
        const [m0, start] = [x(mitte), mit.map(([, e]) => x(e))]
        const f = () => {
          const d = x(mitte) - m0
          m.bilder += Math.abs(d) > 3
          m.weit = Math.max(m.weit, Math.abs(d))
          mit.forEach(([n, e], i) => { m.ab[n] = Math.max(m.ab[n] ?? 0, Math.abs(x(e) - start[i] - d)) })
          if (m.laeuft) requestAnimationFrame(f)
        }
        f()
      })
      await finger(seite, { x: breite * (dx < 0 ? 0.7 : 0.3), dx, ms: 110 })
      await seite.waitForTimeout(2600)
      const m = await seite.evaluate(() => { window.haft.laeuft = false; return window.haft })
      pruefe(m.weit > 200 && m.bilder > 10, `${wann}, ${weg}: Die Straße fährt nicht (${Math.round(m.weit)} Punkte, ${m.bilder} Bilder)`)
      pruefe(m.jeeps === (stunde === 12 ? 1 : 2), `${wann}: ${m.jeeps} Ebenen am Jeepney`)
      // Zwei Punkte Spielraum: Die Häuserzeile rastet je Halt auf ganze Bildpunkte ein
      for (const [n, a] of Object.entries(m.ab)) pruefe(a < 2.5, `${wann}, ${weg}: ${n} löst sich bis zu ${Math.round(a)} Punkte von der Straße`)
    }
    await seite.close()
  }
}

const teil = process.argv[2] ?? 'bedienung'
await laufen(`wischen-${teil}`, { bedienung: 4196, zwanzig: 4197, 'zwanzig-stau': 4198, haften: 4199 }[teil], process.env.GERAET ? [process.env.GERAET] : ['iphone', 'd1280'], async ({ seite, kontext, bild, pruefe, geraet, url }) => {
  if (teil === 'haften') return haften({ kontext, pruefe, url, breite: seite.viewportSize().width })
  const iphone = geraet === 'iphone'
  const [b, y] = [seite.viewportSize().width, 230]
  await seite.waitForSelector('.neu-laden.weg', { state: 'attached' })
  await seite.waitForTimeout(1800)
  await waechter(seite)
  const nummer = async () => Number((await seite.evaluate(() => document.querySelector('.halt-kicker')?.textContent ?? document.querySelector('.fahrplan')?.textContent ?? '')).match(/Halt (\d+)/)?.[1])
  const start = await kamera(seite)
  /** Wartet, bis das Bild steht (statt fester Zeit: schneller, und auf langsamen Rechnern trotzdem sicher) */
  const ruhe = () => seite.evaluate(async () => {
    const lage = () => new DOMMatrix(getComputedStyle(document.querySelector('.linien-bild:not(.alt) .neu-e-mitte')).transform).m41
    let [vor, still] = [NaN, 0]
    for (let i = 0; i < 160 && still < 7; i++) { await new Promise((f) => setTimeout(f, 50)); const l = lage(); still = l === vor && !document.querySelector('.linien-bild:not(.alt) .neu-e-mitte').getAnimations().length ? still + 1 : 0; vor = l }
  })
  /** Wartet, bis etwas stimmt: Neben anderen Abläufen zeichnet der Rechner manchmal langsamer */
  const bis = async (f) => { for (let i = 0; i < 25; i++) { if (await f()) return true; await seite.waitForTimeout(200) } return false }
  /** 20 schnelle Wische in jede Richtung: Der Halt ändert sich nie um mehr als einen auf einmal und insgesamt höchstens einmal je Wisch */
  const zwanzig = async (wann, trackpad = false) => {
    for (const r of [1, -1]) {
      const von = await nummer()
      await seite.evaluate(() => {
        // Der neue Halt gilt mit dem Loslassen (`data-ziel`), die Seite darunter zieht erst nach, wenn die Straße steht
        const lies = () => Number(document.querySelector('.st-szene')?.dataset.ziel ?? (document.querySelector('.halt-kicker')?.textContent ?? document.querySelector('.fahrplan')?.textContent ?? '').match(/Halt (\d+)/)?.[1])
        window.spur = [lies()]; window.haenger = 0; window.spurt = true
        // Jede Meldung einzeln mitschreiben, nicht nur je Bild: Stockt der Rechner, liegen zwei Wische zwischen zwei Bildern
        window.lauscher?.disconnect()
        window.lauscher = new MutationObserver((l) => { for (const m of l) if (m.oldValue && Number(m.oldValue) !== window.spur.at(-1)) window.spur.push(Number(m.oldValue)); const n = lies(); if (n !== window.spur.at(-1)) window.spur.push(n) })
        window.lauscher.observe(document.querySelector('.st-szene'), { attributeFilter: ['data-ziel'], attributeOldValue: true })
        let vor = performance.now()
        const f = (t) => { window.haenger = Math.max(window.haenger, t - vor); vor = t; if (window.spurt) requestAnimationFrame(f) }
        requestAnimationFrame(f)
      })
      for (let i = 0; i < 20; i++) {
        if (trackpad) await wische(r)
        else await finger(seite, { x: r > 0 ? b * 0.9 : b * 0.1, y, dx: -r * b * 0.75, ms: 60 + (i % 4) * 30 })
        await seite.waitForTimeout([30, 90, 200][i % 3])
      }
      await ruhe()
      const { spur, haenger } = await seite.evaluate(() => { window.spurt = false; return { spur: window.spur, haenger: Math.round(window.haenger) } })
      const wo = await nummer()
      pruefe(spur.every((n, i) => !i || Math.abs(n - spur[i - 1]) === 1) && spur.length <= 21, `20 Wische ${wann}${trackpad ? ' (Trackpad)' : ''}: Sprung ${spur.join(' ')}`)
      pruefe(wo !== von || von === (r > 0 ? 14 : 1), `20 Wische ${wann}${trackpad ? ' (Trackpad)' : ''}: bewegt sich nicht (${von})`)
      pruefe(haenger < (process.env.GRENZE ?? 1500), `20 Wische ${wann}${trackpad ? ' (Trackpad)' : ''}: ${haenger} ms Stillstand`)
      console.log(`   20 Wische ${wann}${trackpad ? ' am Trackpad' : ''}: ${spur.join(' ')}, längster Hänger ${haenger} ms`)
    }
  }
  /** Kräftiger Wisch am Trackpad mit Nachlauf wie auf dem Mac, der mitten im nächsten abreißt */
  const wische = (r) => seite.evaluate(async (r) => {
    const hoch = [2, 9, 26, 60, 95, 120, 118]
    const t0 = performance.now()
    let i = 0
    for (const d of [...hoch, ...Array.from({ length: 26 }, (_, k) => Math.max(1, Math.round(105 * Math.exp(-k / 7))))]) {
      if (i % 2 === 0) await new Promise((f) => setTimeout(f, 16))
      document.querySelector('.st-szene').dispatchEvent(Object.defineProperty(new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaX: r * d }), 'timeStamp', { value: t0 + i++ * 8 }))
    }
  }, r)
  const stauLaden = async () => {
    await laden(seite, { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(lernstand(-21))) })
    await seite.reload()
    await seite.waitForSelector('.neu-laden.weg', { state: 'attached' })
    await seite.waitForTimeout(1500)
    if (await seite.$('.st-unterwegs')) { await seite.mouse.click(b / 2, y); await seite.waitForTimeout(700) }
    await waechter(seite)
    await seite.waitForTimeout(1500)
  }
  if (teil !== 'bedienung') {
    if (teil === 'zwanzig-stau') await stauLaden()
    const wann = teil === 'zwanzig' ? 'ohne Stau' : 'mit langem Stau'
    // Am Handy der Finger, am Desktop das Trackpad
    await zwanzig(wann, !iphone)
    const leer = await seite.evaluate(() => [...new Set(window.leer)])
    pruefe(!leer.length, `Leere Stellen: ${leer.slice(0, 4).join(', ')} (${(await seite.evaluate(() => window.leerWo)).join(' | ')})`)
    return
  }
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

  // Kräftig und weit: trotzdem nur einer. Zweimal schnell hintereinander: jedes Mal einer
  await finger(seite, { x: b * 0.9, y, dx: -b * 0.8, ms: iphone ? 80 : 330 })
  await ruhe()
  pruefe(await nummer() === 3, `Kräftiger Wisch: Halt ${await nummer()} statt 3`)
  await finger(seite, { x: b * 0.95, y, dx: -b * 0.9, ms: 40 })
  await ruhe()
  pruefe(await nummer() === 4, `Sehr schneller Wisch: Halt ${await nummer()} statt 4`)
  const weit = 4
  await finger(seite, { x: b * 0.3, y, dx: 90, ms: 110 })
  await seite.waitForTimeout(120)
  await finger(seite, { x: b * 0.3, y, dx: 90, ms: 110 })
  await ruhe()
  pruefe(await bis(async () => await nummer() === weit - 2), `Zweimal schnell zurück: Halt ${await nummer()} statt ${weit - 2}`)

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
        await new Promise((f) => setTimeout(f, 14))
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
  await stauLaden()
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
