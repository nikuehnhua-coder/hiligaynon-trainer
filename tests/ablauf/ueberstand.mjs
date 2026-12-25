// Sucht auf allen Seiten nach Text und Teilen, die aus ihrem Kasten oder aus dem Bild ragen oder abgeschnitten sind.
// Viele Fenstergrößen, Deutsch und Englisch; die Übersichtskarte zusätzlich mit 0 bis 1755 fälligen Wörtern und dreistelliger Serie.
// Schnelle Prüfung gegen den Dev-Server: URL_APP=http://localhost:5173/ node tests/ablauf/ueberstand.mjs
import { lernstandDatei } from '../daten/lesen.mjs'
import { einstellungen, laden, laufen } from './gemeinsam.mjs'

const DESKTOP = [900, 1000, 1099, 1100, 1280, 1440, 1920].flatMap((b) => [600, 700, 760, 800, 1100].map((h) => [b, h]))
const HANDY = [[320, 568], [375, 667], [390, 844], [430, 932]]

const suche = (seite) =>
  seite.evaluate(() => {
    const funde = new Set()
    const zeig = (e) => `${e.tagName.toLowerCase()}.${[...e.classList].join('.')}`
    const weg = (e) => e.closest('svg, .szene, .buehne, #intro, [aria-hidden="true"]')
    const gang = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    const bereich = document.createRange()
    for (let t = gang.nextNode(); t; t = gang.nextNode()) {
      const e = t.parentElement
      if (!t.data.trim() || !e || weg(e) || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
      bereich.selectNodeContents(t)
      const r = bereich.getBoundingClientRect()
      if (r.width < 3 || r.height < 3) continue
      const text = t.data.trim().slice(0, 30)
      let [rollt, k] = [false, e]
      for (; k && k !== document.body; k = k.parentElement) {
        const s = getComputedStyle(k)
        const q = k.getBoundingClientRect()
        const quer = r.right > q.right + 1 || r.left < q.left - 1
        const hoch = r.bottom > q.bottom + 3 || r.top < q.top - 3
        if (/auto|scroll/.test(s.overflowX + s.overflowY)) {
          rollt = true
          break
        }
        if (/hidden|clip/.test(s.overflowX) && s.display !== 'inline' && (quer || hoch) && q.width > 3) funde.add(`abgeschnitten „${text}“ in ${zeig(k)}`)
        const kasten = s.borderRightWidth !== '0px' || (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent')
        if (kasten && s.display !== 'inline' && (quer || hoch)) funde.add(`ragt heraus „${text}“ aus ${zeig(k)}`)
        if (s.position === 'fixed') break
      }
      if (!rollt && (r.right > innerWidth + 1 || r.left < -1)) funde.add(`aus dem Bild „${text}“ in ${zeig(e)}`)
    }
    // Knöpfe und Karten, die aus ihrer Karte ragen
    for (const e of document.querySelectorAll('button, .gruppe, section, dl > div')) {
      if (weg(e) || !e.checkVisibility()) continue
      const karte = e.parentElement.closest('.fp-karte, .gruppe, .bereich, .blatt, .dialog, .halt-info, .status-kachel')
      if (!karte) continue
      const [r, q] = [e.getBoundingClientRect(), karte.getBoundingClientRect()]
      if (r.right > q.right + 1 || r.left < q.left - 1 || r.bottom > q.bottom + 1) funde.add(`${zeig(e)} ragt aus ${zeig(karte)}`)
    }
    return [...funde]
  })

await laufen('ueberstand', 4192, ['iphone', 'd1280'], async ({ seite, bild, pruefe, geraet, url }) => {
  const groessen = geraet === 'iphone' ? HANDY : DESKTOP
  const gemeldet = new Set()
  const messen = async (wo, liste = groessen) => {
    for (const [width, height] of liste) {
      await seite.setViewportSize({ width, height })
      await seite.waitForTimeout(60)
      for (const f of await suche(seite)) {
        if (gemeldet.has(wo + f)) continue
        gemeldet.add(wo + f)
        pruefe(false, `${wo} ${width}x${height}: ${f}`)
      }
    }
    await seite.setViewportSize({ width: liste.at(-1)[0], height: liste.at(-1)[1] })
  }
  const wenige = geraet === 'iphone' ? HANDY : [[900, 600], [1100, 700], [1280, 800], [1920, 1100]]
  const tab = (n) => seite.locator('.tab').nth(n).click()

  for (const sprache of ['de', 'en']) {
    if (sprache === 'de') {
      const datei = lernstandDatei(1)
      const d = JSON.parse(datei.buffer.toString())
      for (const zeit of [Date.now() - 9e7, Date.now() - 8.9e7])
        d.einstellungen.push({ schluessel: `paar:didto|diri:${zeit}`, wert: { paar: 'didto|diri', zeit, tag: new Date(zeit).toISOString().slice(0, 10), art: 'verwechselt' } })
      await laden(seite, { ...datei, buffer: Buffer.from(JSON.stringify(d)) })
    } else {
      await einstellungen(seite)
      await seite.click('button:has-text("English")')
      await seite.click('.tab:has-text("Learn")')
      await seite.waitForSelector('.szene')
    }
    await seite.waitForTimeout(500)
    await messen(`${sprache} Start`)
    if (geraet !== 'iphone') {
      // Echte Karte, andere Zahlen: so breit können Text und Serie werden
      for (const [zahl, serie, xp] of [[1, 1, 5], [99, 45, 100], [282, 128, 100], [1755, 365, 100]]) {
        const woerter = sprache === 'de' ? `${zahl} ${zahl === 1 ? 'Wort' : 'Wörter'} fällig` : `${zahl} ${zahl === 1 ? 'word' : 'words'} due`
        const setzen = () =>
          seite.evaluate(
            ([w, s, x]) => {
              const text = (q, v) => (document.querySelector(q).lastChild.data = v)
              document.querySelector('.fp-wdh small').textContent = w
              text('.fp-zahlen .serie', s)
              document.querySelector('.fp-zahlen dd > span').innerHTML = `${x}<small>/100</small>`
              text('.fp-zahlen > div:last-child dd', ' 1755')
            },
            [woerter, serie, xp],
          )
        await setzen()
        await messen(`${sprache} Karte ${zahl}`)
        if (zahl === 1755) {
          await seite.setViewportSize({ width: 900, height: 700 })
          await seite.locator('.fp-reihe').screenshot({ path: `tests/ablauf/bilder/ueberstand-karte-${sprache}.png` })
        }
      }
    }
    await tab(1)
    await seite.waitForSelector('.set-zeile:not(.vk-hoeren)')
    await messen(`${sprache} Vokabeln`, wenige)
    for (const nr of [0, 1, 2]) {
      await seite.locator('.set-zeile:not(.vk-hoeren)').nth(nr).click()
      if (await seite.$('.set-ansicht')) await messen(`${sprache} Set ${nr}`, wenige)
      await tab(1)
    }
    await tab(2)
    await seite.waitForTimeout(500)
    await messen(`${sprache} Wörterbuch`, wenige)
    await tab(3)
    await seite.waitForSelector('.rueckblick-zahlen')
    await messen(`${sprache} Profil`, wenige)
    await seite.click('.zahnrad')
    await messen(`${sprache} Einstellungen`, wenige)
    await tab(0)
    await seite.waitForSelector('.szene')
    await seite.click(geraet === 'iphone' ? '.kurz-knopf' : '.fp-kurz')
    await seite.waitForSelector('.paar-karten')
    await messen(`${sprache} Paar`, wenige)
    await seite.click('.lektion-fuss .haupt')
    await seite.waitForSelector('.wahl')
    await seite.click('.wahl')
    await seite.waitForTimeout(400)
    await messen(`${sprache} Paar-Antwort`, wenige)
    if (sprache === 'en') await bild('ende')
    await seite.goto(url)
    // Nach dem Neuladen geht die angefangene Übung weiter: erst verlassen
    await seite.click('.schliessen')
    await seite.waitForSelector('.szene')
  }
})
