// Testbrowser ohne Ton. Prüfskripte holen `chromium` und `webkit` immer von hier, nie direkt aus playwright
// (tests/stumm.test.ts achtet darauf). WebKit hat keinen Schalter dafür, deshalb schaltet stumm.browser.js jede Seite stumm.
import { readFileSync } from 'node:fs'
import * as playwright from 'playwright'

const skript = { content: readFileSync(new URL('stumm.browser.js', import.meta.url), 'utf8') }
/** Das Intro verdeckt die App ein paar Sekunden: in Abläufen überspringen, außer mit newContext({ mitIntro: true }) */
const ohneIntro = { content: "try { sessionStorage.setItem('intro', '1') } catch {}" }
/** Die Schaffnerin würde sich über jeden Ablauf legen: nur mit newContext({ mitSchaffnerin: true }) */
const ohneSchaffnerin = { content: "try { localStorage.setItem('ohne-schaffnerin', '1') } catch {}" }
/** Musik der Startseite zählt sonst bei den Tönen mit: nur mit newContext({ mitMusik: true }) */
const ohneMusik = { content: "try { localStorage.setItem('ohne-musik', '1') } catch {}" }

/** Ist der Bildschirm des Macs gesperrt, stellt der WebKit-Testbrowser Mausereignisse um ein festes Stück versetzt zu (am 26.12. gemessen, auch bei
 *  der alten Fassung). Dann wird die Stelle ausgeglichen und, wo es Touch gibt, statt mit der Maus mit dem Finger getippt; sonst bleibt alles, wie es ist. */
const versetzt = new WeakSet()
async function mausAusgleichen(seite, finger) {
  await seite.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><body style="margin:0;height:100vh"></body>')
  await seite.evaluate(() => { window.maus = null; addEventListener('pointerdown', (e) => { window.maus = [e.clientX, e.clientY] }, true) })
  // Gemessen wird beim Drücken: Reine Bewegungen kommen versetzt gar nicht erst an. Zwei Punkte, weil auch der Maßstab nicht stimmt
  const probe = async (x, y) => { await seite.mouse.click(x, y); await seite.waitForTimeout(150); return seite.evaluate(() => window.maus) }
  const a = await probe(100, 100)
  if (!a || Math.hypot(a[0] - 100, a[1] - 100) < 3) return seite
  const b = await probe(300, 700)
  const [mx, my] = [(b[0] - a[0]) / 200, (b[1] - a[1]) / 600]
  const { mouse } = seite
  const [move, down, up] = [mouse.move.bind(mouse), mouse.down.bind(mouse), mouse.up.bind(mouse)]
  mouse.move = (x, y, o) => move(100 + (x - a[0]) / mx, 100 + (y - a[1]) / my, o)
  mouse.click = async (x, y) => { await mouse.move(x, y); await down(); await up() }
  versetzt.add(seite)
  const klicken = async (ort, o) => {
    if (finger) return ort.tap(o)
    await ort.scrollIntoViewIfNeeded(o) // wartet, bis es da ist und ruhig steht
    const r = await ort.boundingBox()
    await mouse.click(r.x + r.width / 2, r.y + r.height / 2)
  }
  seite.click = (wahl, o) => klicken(seite.locator(wahl).first(), o)
  seite.klicken = klicken
  const orte = Object.getPrototypeOf(seite.locator('body'))
  if (!orte.klick) {
    orte.klick = orte.click
    orte.click = function (o) { return versetzt.has(this.page()) ? this.page().klicken(this, o) : this.klick(o) }
  }
  return seite
}

function stummerBrowser(browser) {
  const ausgleich = browser.browserType().name() === 'webkit' ? mausAusgleichen : (s) => s
  const [kontext, seite] = [browser.newContext.bind(browser), browser.newPage.bind(browser)]
  browser.newContext = async (o) => {
    const { mitIntro, mitSchaffnerin, mitMusik, ...rest } = o ?? {}
    const k = await kontext(rest)
    await k.addInitScript(skript)
    if (!mitIntro) await k.addInitScript(ohneIntro)
    if (!mitSchaffnerin) await k.addInitScript(ohneSchaffnerin)
    if (!mitMusik) await k.addInitScript(ohneMusik)
    const neu = k.newPage.bind(k)
    k.newPage = async () => ausgleich(await neu(), rest.hasTouch)
    return k
  }
  browser.newPage = async (o) => {
    const s = await seite(o)
    await s.context().addInitScript(skript)
    await s.context().addInitScript(ohneIntro)
    await s.context().addInitScript(ohneSchaffnerin)
    await s.context().addInitScript(ohneMusik)
    return ausgleich(s, o?.hasTouch)
  }
  return browser
}
const still = (art) => ({
  launch: async (o = {}) => stummerBrowser(await art.launch(art.name() === 'chromium' ? { ...o, args: [...(o.args ?? []), '--mute-audio'] } : o)),
})

export const chromium = still(playwright.chromium)
export const webkit = still(playwright.webkit)
export const devices = playwright.devices
