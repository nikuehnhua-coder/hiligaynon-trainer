// Testbrowser ohne Ton. Prüfskripte holen `chromium` und `webkit` immer von hier, nie direkt aus playwright
// (tests/stumm.test.ts achtet darauf). WebKit hat keinen Schalter dafür, deshalb schaltet stumm.browser.js jede Seite stumm.
import { readFileSync } from 'node:fs'
import * as playwright from 'playwright'

const skript = { content: readFileSync(new URL('stumm.browser.js', import.meta.url), 'utf8') }

function stummerBrowser(browser) {
  const [kontext, seite] = [browser.newContext.bind(browser), browser.newPage.bind(browser)]
  browser.newContext = async (o) => {
    const k = await kontext(o)
    await k.addInitScript(skript)
    return k
  }
  browser.newPage = async (o) => {
    const s = await seite(o)
    await s.context().addInitScript(skript)
    return s
  }
  return browser
}
const still = (art) => ({
  launch: async (o = {}) => stummerBrowser(await art.launch(art.name() === 'chromium' ? { ...o, args: [...(o.args ?? []), '--mute-audio'] } : o)),
})

export const chromium = still(playwright.chromium)
export const webkit = still(playwright.webkit)
export const devices = playwright.devices
