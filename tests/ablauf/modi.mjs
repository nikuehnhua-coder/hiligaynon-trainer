// Lektion in allen Abfrage-Arten, jeweils mit falscher Antwort und „Weiß ich nicht“
import { idsVon, laden, laufen, lektionLoesen, sicherung, starten } from './gemeinsam.mjs'

const modus = process.argv[2]
await laufen(`lektion-${modus.split(' ').at(-1)}`, { 'Multiple Choice': 4182, Tippen: 4183 }[modus], ['iphone', 'd1280'], async ({ seite, bild, pruefe }) => {
  await laden(seite, await sicherung({ ids: idsVon(1, 'Begrüßung', 'Grundwörter', 'Zahlen'), grammatikIds: ['g1-satzbau', 'g2-fragen', 'g2b-gusto'] }))
  await seite.waitForTimeout(600)
  if (await seite.$('.halt-info.unterwegs')) await seite.waitForSelector('.halt-info:not(.unterwegs)', { timeout: 12000 })
  await starten(seite, modus)
  console.log(modus, JSON.stringify(await lektionLoesen(seite, { 2: 'falsch', 5: 'aufgeben', 20: 'falsch', 23: 'aufgeben', 25: 'falsch', 26: 'aufgeben' }, bild)))
  // Töne werden ausgelöst, sind im Test aber nie zu hören (tests/stumm.mjs)
  pruefe((await seite.evaluate(() => performance.getEntriesByType('mark').filter((m) => m.name.startsWith('klang richtig')).length)) > 0, 'In der Lektion wurde kein Ton ausgelöst')
})
