// Lektion in allen Abfrage-Arten, jeweils mit falscher Antwort und „Weiß ich nicht“
import { idsVon, laden, laufen, lektionLoesen, sicherung, starten } from './gemeinsam.mjs'

const modus = process.argv[2]
await laufen(`modus-${modus}`, { Auswahl: 4182, Tippen: 4183, Aufdecken: 4184 }[modus], ['iphone', 'd1280'], async ({ seite, bild }) => {
  await laden(seite, await sicherung({ ids: idsVon(1, 'Begrüßung') }))
  await seite.waitForTimeout(600)
  if (await seite.$('.halt-info.unterwegs')) await seite.waitForSelector('.halt-info:not(.unterwegs)', { timeout: 12000 })
  await starten(seite, modus)
  console.log(modus, JSON.stringify(await lektionLoesen(seite, { 2: 'falsch', 5: 'aufgeben' }, bild)))
})
