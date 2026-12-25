// Aufnahmen: Zuschnitt ohne Bewertung, was als offen gilt, Einarbeiten von Dateien
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { pruefeGehoert, satzOptionen } from '../src/hoerplan'
import { antwort, pruefStuecke, type PruefStand } from '../src/pruefdaten'
import { alleSaetze } from '../src/saetze'
import { lage, sprechListe, sprechText, type Aufnahme } from '../src/sprechspeicher'
import { findeSchnitt, verlangsamt, zuschneiden } from '../src/ton'
import { vorzuladen } from '../src/tonspeicher'
import { alleWoerter, wortNachId } from '../src/vokabeln'
import { kette, rascheln, RATE, silben, stille, wav } from './stimme.mjs'

const pause = () => stille(0.5)
const laenge = (x: Float32Array) => { const s = findeSchnitt(x, RATE); return s && s.bis - s.von }

test('Nur wenn überhaupt kein Ton ankam, gibt es keinen Schnitt', () => {
  expect(findeSchnitt(stille(2), RATE)).toBeNull()
  expect(findeSchnitt(new Float32Array(0), RATE)).toBeNull()
  // Alles andere beurteilt nur ein Mensch: leise, laut, Rascheln, sehr kurz, zweimal gesprochen, am Rand abgeschnitten
  for (const x of [silben(2, { laut: 0.008 }), silben(2, { laut: 3 }).map((v) => Math.max(-1, Math.min(1, v))), rascheln(1), silben(1).slice(0, 0.1 * RATE), kette(silben(2), stille(0.9), silben(2))])
    expect(findeSchnitt(kette(pause(), x, pause()), RATE)).not.toBeNull()
  expect(findeSchnitt(kette(silben(2).slice(0.1 * RATE), pause()), RATE)?.von).toBe(0)
})

test('Der Schnitt lässt Rand und schneidet nichts heraus', () => {
  // 0,4 s Sprache mitten in langer Stille: vorn mindestens 0,2 s, hinten mindestens 0,35 s Rand
  const s = findeSchnitt(kette(stille(1), silben(2), stille(1)), RATE)!
  expect(s.von).toBeGreaterThan(0.7)
  expect(s.von).toBeLessThan(0.8)
  expect(s.bis).toBeGreaterThan(1.75)
  expect(s.bis).toBeLessThan(1.9)
  // Zweimal gesprochen: beides bleibt drin
  expect(laenge(kette(pause(), silben(2), stille(0.9), silben(2), pause()))!).toBeGreaterThan(1.7)
  // Ein leiser letzter Laut gehört noch dazu
  expect(findeSchnitt(kette(stille(1), silben(2), silben(1, { laut: 0.012 }), stille(1)), RATE)!.bis).toBeGreaterThan(1.85)
})

test('Zuschnitt: laut und leise danach gleich laut, nichts am Anschlag', () => {
  const laut = (x: Float32Array) => 10 * Math.log10(x.reduce((a, v) => a + v * v, 0) / x.length)
  const [a, b] = [0.05, 0.6].map((l) => {
    const x = kette(stille(1.2), silben(3, { laut: l }), stille(0.9))
    return zuschneiden(x, RATE, findeSchnitt(x, RATE)!)
  })
  expect(a.length / RATE).toBeGreaterThan(1.1)
  expect(a.length / RATE).toBeLessThan(1.4)
  expect(Math.abs(laut(a) - laut(b))).toBeLessThan(1)
  for (const x of [a, b]) expect(Math.max(...x)).toBeLessThan(0.9)
})

test('Langsamer: länger, aber gleiche Tonhöhe', () => {
  const x = silben(6, { hoehe: 200 })
  const y = verlangsamt(x, RATE, 0.65)
  expect(y.length / x.length).toBeGreaterThan(1.5)
  const takt = (z: Float32Array) => {
    // Grundton über die Selbstähnlichkeit in der Mitte
    const von = Math.round(z.length / 2)
    let [beste, bei] = [-Infinity, 0]
    for (let v = 150; v < 420; v++) {
      let s = 0
      for (let i = 0; i < 1500; i++) s += z[von + i] * z[von + i + v]
      if (s > beste) [beste, bei] = [s, v]
    }
    return bei
  }
  expect(Math.abs(takt(y) - takt(x))).toBeLessThan(14)
})

const leer: PruefStand = { name: '', ergebnisse: {} }
const wort = pruefStuecke.find((p) => p.art === 'wort')!
const auf = (text: string, am = '2027-01-02T10:00:00.000Z', rest = {}): Aufnahme => ({ id: wort.id, text, am, dauer: 1, typ: '', ...rest })

test('Was noch einzusprechen ist', () => {
  expect(sprechText(wort, leer)).toBe(wort.hil)
  const besser = { name: '', ergebnisse: { [wort.id]: antwort(wort, 'falsch', 'neue Form') } }
  expect(sprechText(wort, besser)).toBe('neue Form')
  expect(sprechText(wort, { name: '', ergebnisse: { [wort.id]: antwort(wort, 'falsch') } })).toBeUndefined()
  expect(lage(wort, wort.hil, undefined, {})).toBe('offen')
  expect(lage(wort, wort.hil, auf(wort.hil), {})).toBe('fertig')
  expect(lage(wort, 'neue Form', auf(wort.hil), {})).toBe('neuer-text')
  expect(lage(wort, wort.hil, undefined, { [wort.id]: { text: wort.hil, am: 'x' } })).toBe('fertig')
  // Aussortiert: offen, bis sie es neu gesprochen hat
  const falsch = { [wort.id]: { text: wort.hil, am: '2027-01-02T10:00:00.000Z', falsch: true as const } }
  expect(lage(wort, wort.hil, auf(wort.hil), falsch)).toBe('nochmal')
  expect(lage(wort, wort.hil, undefined, falsch)).toBe('nochmal')
  expect(lage(wort, wort.hil, auf(wort.hil, '2027-01-03T10:00:00.000Z'), falsch)).toBe('fertig')
  expect(lage(wort, wort.hil, auf(wort.hil, undefined, { geloescht: true }), {})).toBe('offen')
})

test('Reihenfolge beim Einsprechen: Linie 1 zuerst, alles genau einmal', () => {
  const l = sprechListe('wort')
  expect(new Set(l.map((p) => p.id)).size).toBe(alleWoerter.length)
  expect(l.slice(0, 40).every((p) => p.stufe === 1)).toBe(true)
  expect(sprechListe('satz')).toHaveLength(alleSaetze.length)
})

test('Hören: gleich klingende Wörter zählen, beim Schreiben nur das gehörte', () => {
  const siya = alleWoerter.filter((w) => w.hil.toLowerCase() === 'siya')
  if (siya.length > 1) expect(pruefeGehoert(siya[1].de.split(/[;,(]/)[0], siya[0], 'hil-de').ergebnis).not.toBe('falsch')
  const [gusto, luyag] = [wortNachId.get('gusto')!, wortNachId.get('luyag')!]
  expect(pruefeGehoert(luyag.hil, gusto, 'de-hil').ergebnis).toBe('falsch')
  expect(pruefeGehoert(gusto.hil, gusto, 'de-hil').ergebnis).toBe('richtig')
  const o = satzOptionen(alleSaetze[5], (s) => s.de, alleSaetze)
  expect(o).toHaveLength(3)
  expect(new Set(o.map((x) => x.text)).size).toBe(3)
  expect(vorzuladen(new Set(), new Set()).every((id) => typeof id === 'string')).toBe(true)
})

test('Einarbeiten: doppelt gelesen schadet nicht, das Neueste gilt, Löschen und Aussortieren wirken', () => {
  const ordner = mkdtempSync(join(tmpdir(), 'aufnahmen-'))
  const [daten, eingang, ton] = ['data', 'audio-eingang', 'ton'].map((x) => join(ordner, x))
  cpSync(new URL('../data/', import.meta.url).pathname, daten, { recursive: true, filter: (f) => !/\/(pruefung|aufnahmen)(\/|$)/.test(f) })
  mkdirSync(eingang)
  writeFileSync(join(eingang, 'Lektion 2.m4a'), 'alt') // liegt dort noch und wird nie benutzt
  const ruf = (...a: string[]) => execFileSync('node', ['scripts/aufnahmen.mjs', ...a], { env: { ...process.env, DATEN: `${daten}/`, EINGANG: eingang, TON: ton }, encoding: 'utf8' })
  const lies = (f: string) => JSON.parse(readFileSync(join(daten, 'aufnahmen', f), 'utf8'))
  const klang = (n: number) => wav(kette(pause(), silben(n), pause())).toString('base64')
  const [w1, w2, w3, w4] = alleWoerter
  const a = (w: typeof w1, tag: number, daten: string | null, rest = {}) => ({ id: w.id, text: w.hil, am: `2027-01-0${tag}T10:00:00.000Z`, dauer: 1, typ: 'audio/wav', ...(daten ? { daten } : { geloescht: true }), ...rest })
  const datei = (name: string, aufnahmen: unknown[], sprecher = 'aaaa1111', wer = 'Testperson') =>
    writeFileSync(join(eingang, name), JSON.stringify({ app: 'hiligaynon-trainer-pruefung', format: 1, name: wer, datum: '2027-01-01', ergebnisse: [], teil: [1, 1], sprecher, einverstanden: '2027-01-01', aufnahmen }))

  datei('eins.txt', [a(w1, 1, klang(2)), a(w2, 1, klang(2)), a(w3, 1, wav(stille(2)).toString('base64')), a(w4, 1, klang(3), { text: 'ganz anders' })])
  expect(ruf('einarbeiten')).toMatch(/3 neu, 0 schon bekannt, 1 aussortiert, 1 warten/)
  expect(Object.keys(lies('liste.json')).sort()).toEqual([w1.id, w2.id].sort())
  expect(readdirSync(ton)).toHaveLength(2)
  expect(lies('stand.json')[w3.id].falsch).toBe(true)
  expect(JSON.stringify(lies('stand.json'))).not.toContain('Testperson')
  const vorher = lies('liste.json')
  expect(ruf('einarbeiten')).toMatch(/0 neu, 4 schon bekannt/)
  expect(lies('liste.json')).toEqual(vorher)

  // Neuere Aufnahme ersetzt, Löschen wirkt, die ältere Datei bringt nichts zurück
  datei('zwei.txt', [a(w1, 3, klang(4)), a(w2, 3, null), a(w3, 3, klang(2))])
  expect(ruf('einarbeiten')).toMatch(/2 neu, 1 schon bekannt, 0 aussortiert, 0 warten auf eine Korrektur, 1 gelöscht/)
  expect(lies('liste.json')[w1.id]).not.toBe(vorher[w1.id])
  expect(Object.keys(lies('liste.json')).sort()).toEqual([w1.id, w3.id].sort())
  ruf('einarbeiten', join(eingang, 'eins.txt'))
  expect(Object.keys(lies('liste.json')).sort()).toEqual([w1.id, w3.id].sort())

  // Falsch: fliegt raus und bleibt draußen, auch wenn die Datei noch einmal kommt
  ruf('falsch', w1.id)
  ruf('einarbeiten')
  expect(Object.keys(lies('liste.json'))).toEqual([w3.id])
  expect(existsSync(join(ton, `${vorher[w1.id]}.m4a`))).toBe(false)

  // Eine zweite Person; die erste will alles entfernt haben
  datei('drei.txt', [a(w2, 5, klang(2))], 'bbbb2222', 'Andere')
  ruf('einarbeiten')
  ruf('entfernen', 'testperson')
  expect(Object.keys(lies('liste.json'))).toEqual([w2.id])
  expect(JSON.parse(readFileSync(join(eingang, 'zwei.txt'), 'utf8')).aufnahmen).toEqual([])
  datei('vier.txt', [a(w1, 7, klang(2))])
  expect(ruf('einarbeiten')).toMatch(/nicht mehr benutzt/)
  expect(Object.keys(lies('liste.json'))).toEqual([w2.id])
  expect(readdirSync(join(eingang, 'fertig'))).toHaveLength(1)
}, 90_000)
