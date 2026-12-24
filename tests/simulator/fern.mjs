// Führt JavaScript in der App im iPhone-Simulator aus (Server „simulator“ aus .claude/launch.json, http://localhost:4185/):
//   node tests/simulator/fern.mjs 'return innerHeight'      – Ergebnis als JSON
//   node tests/simulator/fern.mjs @tests/simulator/lektion.js  – Skript aus Datei; WOERTER und SAETZE stehen darin bereit
//   Zahlen dahinter: Zeitgrenze in Sekunden, dann ANZAHL (z. B. Aufgaben)
import { readdirSync, readFileSync } from 'node:fs'
const lies = (o, f) => readdirSync(o).filter(f).flatMap((d) => JSON.parse(readFileSync(`${o}/${d}`, 'utf8')))
const a = process.argv[2]
const daten = () => `const WOERTER=${JSON.stringify(lies('data', (d) => d.endsWith('.json')).map(({ hil, de }) => ({ hil, de })))};const SAETZE=${JSON.stringify(lies('data/saetze', (d) => d.startsWith('linie')).map(({ hil, de }) => ({ hil, de })))};const ANZAHL=${Number(process.argv[4] ?? 999)};`
const text = a.startsWith('@') ? daten() + readFileSync(a.slice(1), 'utf8') : a
const r = await fetch('http://localhost:4185/__fern/neu', { method: 'POST', headers: { 'x-fern': '1' }, body: text, signal: AbortSignal.timeout(Number(process.argv[3] ?? 60) * 1000) }).catch((e) => ({ text: () => `Keine Antwort aus der App: ${e.message}` }))
console.log(await r.text())
