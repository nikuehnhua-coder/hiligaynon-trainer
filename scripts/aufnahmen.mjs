// Eingesprochene Wörter und Sätze einarbeiten (Ablauf: PRUEFEN.md, „Aufnahmen einarbeiten“).
//   node scripts/aufnahmen.mjs einarbeiten [datei …]   ohne Angabe: alles in audio-eingang/. Antworten gehen dabei an pruefung-einarbeiten.mjs
//   node scripts/aufnahmen.mjs kontrolle               Seite zum schnellen Durchhören, http://localhost:4300 (Vorschau „kontrolle“)
//   node scripts/aufnahmen.mjs falsch <id> …           Aufnahme aussortieren: Sie steht im Prüfmodus wieder als offen
//   node scripts/aufnahmen.mjs entfernen <kennung|name>  alle Aufnahmen einer Person, auch aus den Rohdateien
//   node scripts/aufnahmen.mjs veroeffentlichen        schiebt die Töne in den Zweig „ton“ (danach main pushen)
//   node scripts/aufnahmen.mjs stand
//
// audio-eingang/ (nie im Repo): Rohdateien, fertig/<hash>.m4a, personen.json (Kennung → Name), gehoert.json, gesperrt.json
// data/aufnahmen/stand.json: je Kennung die letzte Aufnahme { text, am, p, h, falsch?, weg? }; liest auch der Prüfmodus
// data/aufnahmen/liste.json: Kennung → Datei in public/ton/, nur was heute gilt; liest die App
// Die Töne liegen in einem eigenen Zweig ohne Vorgeschichte: Was dort entfernt wird, ist wirklich weg, und das Projekt bleibt klein.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pruefeTon, zuschneiden } from '../src/ton.ts'

const wurzel = new URL('../', import.meta.url).pathname
const DATEN = process.env.DATEN ?? join(wurzel, 'data/')
const EINGANG = process.env.EINGANG ?? join(wurzel, 'audio-eingang/')
const TON = process.env.TON ?? join(wurzel, 'public/ton/')
const FERTIG = join(EINGANG, 'fertig')
const FASSUNG = 1 // hochzählen, wenn anders zugeschnitten wird

const lies = (f, sonst) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : sonst)
const zeilen = (o) => {
  const e = Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1))
  return e.length ? `{\n${e.map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n` : '{}\n'
}
const standPfad = join(DATEN, 'aufnahmen/stand.json')
const stand = lies(standPfad, {})
const personen = lies(join(EINGANG, 'personen.json'), {})
const gesperrt = lies(join(EINGANG, 'gesperrt.json'), [])
const gehoert = new Set(lies(join(EINGANG, 'gehoert.json'), []))
const stuecke = new Map()
for (const [ordner, muster] of [['', /\.json$/], ['saetze', /^linie.*\.json$/]])
  for (const f of readdirSync(join(DATEN, ordner)).filter((f) => muster.test(f))) for (const x of lies(join(DATEN, ordner, f))) stuecke.set(x.id, x)

const gleich = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()
const gilt = (id) => {
  const e = stand[id]
  return !!e && !e.falsch && !e.weg && !!stuecke.get(id) && gleich(e.text, stuecke.get(id).hil)
}

/** Schreibt Stand und Liste und legt genau die Töne nach public/ton/, die heute gelten */
function abgleichen() {
  mkdirSync(TON, { recursive: true })
  mkdirSync(join(DATEN, 'aufnahmen'), { recursive: true })
  const liste = Object.fromEntries(Object.keys(stand).filter(gilt).map((id) => [id, stand[id].h]))
  const soll = new Set(Object.values(liste).map((h) => `${h}.m4a`))
  for (const f of readdirSync(TON)) if (!soll.has(f)) rmSync(join(TON, f))
  for (const f of soll) if (!existsSync(join(TON, f))) copyFileSync(join(FERTIG, f), join(TON, f))
  writeFileSync(standPfad, zeilen(stand))
  writeFileSync(join(DATEN, 'aufnahmen/liste.json'), zeilen(liste))
  // Was zu keiner Aufnahme mehr gehört, auch hier löschen
  const da = new Set(Object.values(stand).map((e) => `${e.h}.m4a`))
  if (existsSync(FERTIG)) for (const f of readdirSync(FERTIG)) if (!da.has(f)) rmSync(join(FERTIG, f))
  return liste
}
const nebenbei = (name, wert) => writeFileSync(join(EINGANG, name), `${JSON.stringify(wert, null, 1)}\n`)

const alsDatei = (f) => {
  try {
    const p = JSON.parse(readFileSync(f, 'utf8').replace(/^\uFEFF/, ''))
    return p?.app === 'hiligaynon-trainer-pruefung' && Array.isArray(p.ergebnisse) ? p : null
  } catch {
    return null
  }
}
const rohdateien = () =>
  readdirSync(EINGANG, { recursive: true })
    .map(String)
    .filter((f) => !f.startsWith('fertig') && /\.(txt|json)$/i.test(f) && statSync(join(EINGANG, f)).isFile())
    .map((f) => join(EINGANG, f))

// ---------- Ton lesen und schreiben ----------

function wav(x, rate) {
  const b = Buffer.alloc(44 + x.length * 2)
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16)
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34)
  b.write('data', 36); b.writeUInt32LE(x.length * 2, 40)
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + i * 2)
  return b
}
function ausWav(b) {
  let o = 12
  while (b.toString('latin1', o, o + 4) !== 'data') o += 8 + b.readUInt32LE(o + 4)
  const n = Math.min(b.readUInt32LE(o + 4), b.length - o - 8) >> 1
  return Float32Array.from({ length: n }, (_, i) => b.readInt16LE(o + 8 + 2 * i) / 32768)
}
const RATE = 48000
let browser
/** Android nimmt in einem Format auf, das der Mac nicht liest: Das übernimmt der stumme Testbrowser */
async function imBrowser(daten) {
  if (!browser) {
    const { chromium } = await import('../tests/stumm.mjs')
    const b = await chromium.launch()
    browser = { b, seite: await b.newPage() }
  }
  const text = await browser.seite.evaluate(async ([d, rate]) => {
    const ton = await new OfflineAudioContext(1, 1, rate).decodeAudioData(Uint8Array.from(atob(d), (z) => z.charCodeAt(0)).buffer)
    const x = ton.getChannelData(0)
    const s = Int16Array.from(x, (v) => Math.max(-1, Math.min(1, v)) * 32767)
    let t = ''
    const b = new Uint8Array(s.buffer)
    for (let i = 0; i < b.length; i += 32768) t += String.fromCharCode(...b.subarray(i, i + 32768))
    return btoa(t)
  }, [daten.toString('base64'), RATE])
  const b = Buffer.from(text, 'base64')
  return Float32Array.from({ length: b.length >> 1 }, (_, i) => b.readInt16LE(2 * i) / 32768)
}
const arbeit = mkdtempSync(join(tmpdir(), 'aufnahmen-'))
async function dekodieren(daten, typ) {
  if (!/webm|ogg/.test(typ)) {
    const [rein, raus] = [join(arbeit, /wav/.test(typ) ? 'rein.wav' : 'rein.mp4'), join(arbeit, 'raus.wav')]
    writeFileSync(rein, daten)
    try {
      execFileSync('/usr/bin/afconvert', ['-f', 'WAVE', '-d', `LEI16@${RATE}`, '-c', '1', rein, raus], { stdio: 'pipe' })
      return ausWav(readFileSync(raus))
    } catch {
      /* unbekannte Spielart: Der Browser versucht es noch */
    }
  }
  return imBrowser(daten)
}
function schreiben(x, h) {
  const rein = join(arbeit, 'fertig.wav')
  writeFileSync(rein, wav(x, RATE))
  mkdirSync(FERTIG, { recursive: true })
  execFileSync('/usr/bin/afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '56000', '-q', '127', rein, join(FERTIG, `${h}.m4a`)], { stdio: 'pipe' })
}

// ---------- Befehle ----------

const UNBRAUCHBAR = { leer: 'nichts zu hören', rauschen: 'nur Rauschen', kurz: 'zu kurz' }
const ANHOEREN = { leise: 'sehr leise', uebersteuert: 'übersteuert', abgeschnitten: 'vielleicht abgeschnitten', mehrere: 'vielleicht mehr als ein Wort' }

async function einarbeiten(pfade) {
  const quellen = (pfade.length ? pfade : rohdateien()).map((f) => [f, alsDatei(f)])
  for (const [f, p] of quellen) if (!p) console.log(`übersprungen, keine Datei aus dem Prüfmodus: ${f}`)
  const dateien = quellen.filter(([, p]) => p)
  if (!dateien.length) return console.log('Keine Dateien aus dem Prüfmodus gefunden. Nichts geändert.')
  console.log(execFileSync('node', [join(wurzel, 'scripts/pruefung-einarbeiten.mjs'), ...dateien.map(([f]) => f)], { env: { ...process.env, DATEN: DATEN.endsWith('/') ? DATEN : `${DATEN}/` }, encoding: 'utf8' }).trim())

  // Fehlt von einer geteilten Sendung ein Teil?
  const sendungen = Map.groupBy(dateien.filter(([, p]) => p.teil?.[1] > 1), ([f]) => f.split('/').at(-1).replace(/-part\d+of\d+.*$/, ''))
  for (const [name, l] of sendungen) {
    const da = new Set(l.map(([, p]) => p.teil[0]))
    const fehlt = Array.from({ length: l[0][1].teil[1] }, (_, i) => i + 1).filter((n) => !da.has(n))
    if (fehlt.length) console.log(`ACHTUNG: ${name}: Teil ${fehlt.join(', ')} von ${l[0][1].teil[1]} fehlt. Bitte noch einmal schicken lassen.`)
  }

  const neueste = new Map()
  for (const [, p] of dateien) {
    if (p.sprecher && p.name) personen[p.sprecher] = p.name
    if (gesperrt.includes(p.sprecher)) {
      if (p.aufnahmen?.length) console.log(`Aufnahmen von ${p.sprecher} werden nicht mehr benutzt (auf Wunsch entfernt).`)
      continue
    }
    if (p.aufnahmen?.length && !p.einverstanden) {
      console.log('ACHTUNG: Datei mit Aufnahmen, aber ohne Zustimmung: nicht benutzt.')
      continue
    }
    for (const a of p.aufnahmen ?? []) if (a?.id && a.am && !(neueste.get(a.id)?.am >= a.am)) neueste.set(a.id, { ...a, p: p.sprecher })
  }
  const zahl = { neu: 0, bekannt: 0, entfernt: 0, aussortiert: 0, wartet: 0 }
  const meldungen = []
  for (const a of neueste.values()) {
    const e = stand[a.id]
    if (e && e.am >= a.am) {
      zahl.bekannt++
      continue
    }
    if (a.geloescht) {
      if (e && e.p !== a.p) continue // die gültige Aufnahme ist von jemand anderem
      if (e && !e.weg) zahl.entfernt++
      stand[a.id] = { text: '', am: a.am, p: a.p, weg: true }
      continue
    }
    if (!stuecke.has(a.id)) {
      meldungen.push(`  unbekannte Kennung ${a.id} („${a.text}“)`)
      continue
    }
    const daten = Buffer.from(a.daten ?? '', 'base64')
    let [x, befund] = [null, { mangel: 'leer' }]
    try {
      x = await dekodieren(daten, a.typ)
      befund = pruefeTon(x, RATE, a.text)
    } catch (f) {
      // Nur eine wirklich kaputte Aufnahme darf aussortiert werden. Streikt das Werkzeug, bricht alles ab, ohne etwas zu ändern
      if (!/EncodingError|Unable to decode|Decoding failed/i.test(f.message)) throw f
      meldungen.push(`  nicht lesbar: ${a.text} (${f.message.split('\n')[0]})`)
    }
    const h = createHash('sha1').update(`${FASSUNG}|${a.id}|`).update(daten).digest('hex').slice(0, 7)
    const neu = { text: a.text, am: a.am, p: a.p, h }
    if (!x || UNBRAUCHBAR[befund.mangel]) {
      stand[a.id] = { text: a.text, am: a.am, p: a.p, falsch: true }
      zahl.aussortiert++
      meldungen.push(`  aussortiert, ${UNBRAUCHBAR[befund.mangel] ?? 'unlesbar'}: ${a.text}`)
      continue
    }
    schreiben(zuschneiden(x, RATE, befund), h)
    if (ANHOEREN[befund.mangel]) {
      neu.pruefen = befund.mangel
      meldungen.push(`  bitte anhören, ${ANHOEREN[befund.mangel]}: ${a.text}`)
    }
    stand[a.id] = neu
    zahl.neu++
    if (!gilt(a.id)) {
      zahl.wartet++
      meldungen.push(`  wartet: gesprochen „${a.text}“, in der App steht „${stuecke.get(a.id).hil}“. Geht von selbst an, sobald die Korrektur eingetragen ist (dann: aufnahmen.mjs stand).`)
    }
  }
  const liste = abgleichen()
  nebenbei('personen.json', personen)
  console.log(`Aufnahmen: ${zahl.neu} neu, ${zahl.bekannt} schon bekannt, ${zahl.aussortiert} aussortiert, ${zahl.wartet} warten auf eine Korrektur, ${zahl.entfernt} gelöscht. In der App: ${Object.keys(liste).length}.`)
  for (const m of meldungen) console.log(m)
}

function falsch(ids) {
  for (const id of ids) {
    if (!stand[id] || stand[id].weg) {
      console.log(`Keine Aufnahme zu ${id}`)
      continue
    }
    const { h: _h, pruefen: _p, ...e } = stand[id]
    stand[id] = { ...e, falsch: true }
  }
  abgleichen()
}

function entfernen(wer) {
  const kennungen = [...new Set([...Object.keys(personen), ...Object.values(stand).map((e) => e.p)])].filter((k) => k === wer || personen[k]?.trim().toLowerCase() === wer?.trim().toLowerCase())
  if (!wer || !kennungen.length) return console.log(`Niemand mit „${wer}“ gefunden. Bekannt: ${Object.entries(personen).map(([k, n]) => `${n} (${k})`).join(', ') || 'niemand'}`)
  let n = 0
  for (const [id, e] of Object.entries(stand))
    if (kennungen.includes(e.p)) {
      delete stand[id]
      n++
    }
  // Auch aus den Rohdateien; die Antworten darin bleiben
  for (const f of rohdateien()) {
    const p = alsDatei(f)
    if (!p?.aufnahmen || !kennungen.includes(p.sprecher)) continue
    writeFileSync(f, JSON.stringify({ ...p, aufnahmen: [] }))
  }
  nebenbei('gesperrt.json', [...new Set([...gesperrt, ...kennungen])])
  abgleichen()
  console.log(`${n} Aufnahmen entfernt. Jetzt veröffentlichen, dann sind sie auch auf allen Geräten weg.`)
}

function veroeffentlichen() {
  const liste = abgleichen()
  const fremd = Object.values(liste).filter((h) => !existsSync(join(TON, `${h}.m4a`)))
  if (fremd.length) throw new Error(`Es fehlen Töne: ${fremd.slice(0, 3)}`)
  const env = { ...process.env, GIT_INDEX_FILE: join(arbeit, 'index'), GIT_DIR: join(wurzel, '.git'), GIT_WORK_TREE: TON }
  const git = (...a) => execFileSync('git', a, { env, cwd: TON, encoding: 'utf8' }).trim()
  git('add', '-f', '-A', '.')
  const baum = git('write-tree')
  // Ohne Vorgänger: Entferntes bleibt nicht in der Geschichte des Projekts stehen
  const ich = ['-c', 'user.name=nikuehnhua-coder', '-c', 'user.email=356904167+nikuehnhua-coder@users.noreply.github.com']
  const commit = git(...ich, 'commit-tree', baum, '-m', `Aufnahmen (${Object.keys(liste).length})`)
  execFileSync('git', ['push', '--force', 'origin', `${commit}:refs/heads/ton`], { cwd: wurzel, stdio: 'inherit' })
  console.log('Zweig „ton“ ist aktuell. Jetzt data/aufnahmen committen und main pushen.')
}

/** Die Seite zeigt, was noch nicht angehört ist. Jeder Tipp wird sofort gespeichert. */
function kontrolle() {
  const seite = readFileSync(join(wurzel, 'scripts/kontrolle.html'))
  const PORT = Number(process.env.PORT ?? 4300)
  createServer((frage, antwort) => {
    const { pathname } = new URL(frage.url, 'http://x')
    const sende = (typ, was, code = 200) => antwort.writeHead(code, { 'Content-Type': typ, 'Cache-Control': 'no-store' }).end(was)
    if (frage.method === 'GET' && pathname === '/') return sende('text/html; charset=utf-8', seite)
    if (frage.method === 'GET' && pathname === '/liste') {
      const l = Object.entries(stand).filter(([, e]) => e.h).map(([id, e]) => ({ id, h: e.h, text: e.text, de: stuecke.get(id)?.de, en: stuecke.get(id)?.en, hinweis: ANHOEREN[e.pruefen], gehoert: gehoert.has(e.h), am: e.am }))
      return sende('application/json', JSON.stringify(l.sort((a, b) => Number(!!b.hinweis) - Number(!!a.hinweis) || (a.am < b.am ? -1 : 1))))
    }
    const ton = pathname.match(/^\/ton\/([0-9a-f]+)\.m4a$/)?.[1]
    if (frage.method === 'GET' && ton && existsSync(join(FERTIG, `${ton}.m4a`))) return sende('audio/mp4', readFileSync(join(FERTIG, `${ton}.m4a`)))
    // Nur die Seite selbst darf etwas ändern, keine fremde
    if (frage.method !== 'POST' || frage.headers['x-kontrolle'] !== '1') return sende('text/plain', 'nein', 404)
    let text = ''
    frage.on('data', (d) => (text += d))
    frage.on('end', () => {
      const { id, h } = JSON.parse(text)
      if (stand[id]?.h !== h) return sende('text/plain', 'veraltet', 409)
      if (pathname === '/falsch') falsch([id])
      gehoert.add(h)
      nebenbei('gehoert.json', [...gehoert])
      sende('text/plain', 'ok')
    })
  }).listen(PORT, '127.0.0.1', () => console.log(`Kontrolle: http://localhost:${PORT}/`))
}

const [befehl, ...rest] = process.argv.slice(2)
mkdirSync(EINGANG, { recursive: true })
if (befehl === 'einarbeiten') await einarbeiten(rest)
else if (befehl === 'falsch') falsch(rest)
else if (befehl === 'entfernen') entfernen(rest.join(' '))
else if (befehl === 'veroeffentlichen') veroeffentlichen()
else if (befehl === 'kontrolle') kontrolle()
else if (befehl === 'stand') {
  const liste = abgleichen()
  const e = Object.values(stand)
  console.log(`In der App: ${Object.keys(liste).length}. Aussortiert: ${e.filter((x) => x.falsch).length}. Warten auf eine Korrektur: ${e.filter((x) => x.h).length - Object.keys(liste).length}. Noch nicht angehört: ${e.filter((x) => x.h && !gehoert.has(x.h)).length}.`)
} else console.log('Aufruf: node scripts/aufnahmen.mjs einarbeiten|kontrolle|falsch|entfernen|veroeffentlichen|stand')
await browser?.b.close()
rmSync(arbeit, { recursive: true, force: true })
