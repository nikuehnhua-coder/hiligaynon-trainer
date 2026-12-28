// Prüft die Hörprobe (?musik) stumm: node tests/hoerprobe.mjs (nach npm run build, 1 Minute). Nichts ist zu hören, es wird nur gerechnet.
// Die fertigen Dateien werden in Safari und Chrome ausgepackt: Übersteuert etwas, knackt es an der Schleife, stimmen die Längen? Dann Knöpfe und Regler.
import { chromium, devices, webkit } from './stumm.mjs'
import { BILDER, server } from './ablauf/gemeinsam.mjs'

const s = await server(4198)
process.on('uncaughtException', (e) => { console.log(`✗ abgebrochen: ${e.message}`); s.stopp(); process.exit(1) })
let schlecht = 0
const pruefe = (ok, text) => { if (!ok) { schlecht++; console.log(`✗ ${text}`) } }
for (const [art, browser, optionen] of [['Safari', webkit, devices['iPhone 14']], ['Chrome', chromium, { viewport: { width: 1280, height: 800 } }]]) {
  const br = await browser.launch()
  const k = await br.newContext({ ...optionen, locale: 'de-DE', serviceWorkers: 'block' })
  const p = await k.newPage()
  p.on('pageerror', (e) => pruefe(false, `${art}: ABSTURZ ${e.message}`))
  // Daneben die Vorschau der Schaffnerin offen lassen: Auf keiner der beiden Seiten darf „Die App lädt gerade nicht“ erscheinen
  const neben = await k.newPage()
  await neben.goto(`${s.url}?schaffnerin`)
  const seit = Date.now()
  await p.goto(`${s.url}?musik`)
  await p.waitForSelector('.hoerprobe')
  const werte = await p.evaluate(async () => {
    const c = new OfflineAudioContext(2, 1, 44100)
    const aus = {}
    for (const [name, dauer] of Object.entries({ 'kai-meer': 110, 'kai-schwung': 110, 'kai-gemuetlich': 120, 'kai-a': 102.857, 'kai-b': 102.857, 'kai-c': 102.857, morgen: 68.571, mittag: 67.2, abend: 75.789, meer: 12, richtig: 0, falsch: 0, geschafft: 0, halt: 0, 'welle-1': 0, 'welle-4': 0, 'moewe-1': 0, 'moewe-3': 0 })) {
      const b = await c.decodeAudioData(await (await fetch(`hoerprobe/${name}.m4a`)).arrayBuffer())
      let [spitze, naht, sonst] = [0, 0, 0]
      for (const kanal of [0, 1]) {
        const d = b.getChannelData(kanal)
        for (let i = 1; i < d.length; i++) spitze = Math.max(spitze, Math.abs(d[i]))
        if (!dauer) continue
        // An der Naht springt es von `bis` nach `von`: Der Sprung darf nicht größer sein als die Schritte ringsum
        const [von, bis] = [Math.round(0.25 * 44100), Math.round((0.25 + dauer) * 44100)]
        naht = Math.max(naht, Math.abs(d[von] - d[bis - 1]))
        for (let i = -2000; i < 2000; i++) sonst = Math.max(sonst, Math.abs(d[von + 2001 + i] - d[von + 2000 + i]), Math.abs(d[bis - 2001 + i] - d[bis - 2002 + i]))
      }
      aus[name] = { laenge: b.duration, dauer, spitze, naht, sonst }
    }
    return aus
  })
  for (const [name, w] of Object.entries(werte)) {
    pruefe(w.spitze < 0.95, `${art} ${name}: übersteuert (${w.spitze.toFixed(2)})`)
    if (!w.dauer) continue
    pruefe(w.laenge >= w.dauer + 0.45, `${art} ${name}: zu kurz (${w.laenge.toFixed(3)} s)`)
    pruefe(w.naht <= w.sonst * 1.3 + 0.002, `${art} ${name}: Sprung an der Schleife (${w.naht.toFixed(4)}, sonst höchstens ${w.sonst.toFixed(4)})`)
    console.log(`  ${art} ${name.padEnd(7)} ${w.laenge.toFixed(3)} s, Spitze ${w.spitze.toFixed(2)}, Naht ${w.naht.toFixed(4)}, ringsum ${w.sonst.toFixed(4)}`)
  }
  await p.screenshot({ path: `${BILDER}/hoerprobe-${art}.png`, fullPage: true })
  const gespielt = () => p.evaluate(() => window.tonAusgeloest.aufnahme)
  const druecken = async (name, soll) => {
    const vor = await gespielt()
    await p.getByRole('button', { name }).click()
    await p.waitForTimeout(700)
    pruefe((await gespielt()) > vor === soll, `${art}: „${name}“ ${soll ? 'löst keinen Ton aus' : 'spielt weiter'}`)
  }
  // Umschalten zwischen den Fassungen: gleiche Stelle, der Balken springt nicht zurück
  const weg = () => p.$eval('.hp-weg i', (e) => parseFloat(e.style.width))
  await druecken(/^Mit Schwung/, true)
  await p.waitForTimeout(3000)
  const vorher = await weg()
  for (const n of [/^Gemütlich/, /^Mit Schwung/]) await druecken(n, true)
  pruefe(vorher > 1.5 && (await weg()) > vorher, `${art}: Umschalten fängt vorne an (${vorher} → ${await weg()})`)
  pruefe((await p.locator('.hp-stueck[aria-pressed="true"]').count()) === 1, `${art}: zwei Fassungen zugleich an`)
  await druecken(/^Das Original/, true)
  await p.getByText('Frühere Versuche').click()
  await druecken(/C · Barfuß/, true)
  await druecken(/^Mangoschatten/, true)
  pruefe((await p.locator('.hp-stueck[aria-pressed="true"]').count()) === 1, `${art}: zwei Stücke zugleich an`)
  await druecken(/^Mangoschatten/, false)
  await druecken(/^Wellen und Möwen/, true)
  // Das Meer darf nie doppelt laufen: „Alles zusammen“ schaltet es aus, und wer es dann anschaltet, hört das Lied allein weiter
  const an = () => p.$$eval('.hp-stueck[aria-pressed="true"] b', (l) => l.map((e) => e.textContent).join('+'))
  await druecken(/^Alles zusammen/, true)
  pruefe((await an()) === 'Alles zusammen', `${art}: neben „Alles zusammen“ läuft noch etwas (${await an()})`)
  await druecken(/^Wellen und Möwen/, true)
  pruefe((await an()) === 'Mit Schwung+Wellen und Möwen', `${art}: Meer doppelt (${await an()})`)
  // Jeder Klang der App hat einen Knopf und klingt, jede Fassung; Schleifen gehen beim zweiten Tipp aus
  for (const b of await p.$$('[data-klang]')) {
    const n = await b.getAttribute('data-klang')
    const fassungen = Number((await b.textContent()).match(/(\d) Fassungen/)?.[1] ?? 1)
    for (let i = 0; i < fassungen; i++) {
      const vor = await gespielt()
      await b.click()
      for (let k = 0; k < 40 && (await gespielt()) === vor; k++) await p.waitForTimeout(50)
      pruefe((await gespielt()) > vor, `${art}: „${n}“ Fassung ${i + 1} löst keinen Ton aus`)
    }
    if (await b.getAttribute('aria-pressed')) { await b.click(); pruefe((await b.getAttribute('aria-pressed')) === 'false', `${art}: „${n}“ geht nicht aus`) }
  }
  await p.locator('input[type=range]').first().fill('0.2')
  pruefe(!(await p.getByRole('alert').count()), `${art}: Fehlermeldung zu sehen`)
  await p.waitForTimeout(Math.max(0, 13000 - (Date.now() - seit)))
  for (const [n, x] of [['?musik', p], ['?schaffnerin', neben]]) pruefe(!(await x.$('.notausgang')), `${art} ${n}: „Die App lädt gerade nicht“`)
  await br.close()
}
s.stopp()
console.log(schlecht ? `✗ ${schlecht} Fehler` : '✓ Hörprobe in Ordnung')
process.exitCode = schlecht ? 1 : 0
