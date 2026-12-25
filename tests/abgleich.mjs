// Abgleich zweier Geräte ohne Konto und ohne Netz: Gerät A mit der neuen, Gerät B mit der alten Fassung, dazwischen ein nachgestellter
// Server, der nur die Änderungen weiterreicht. In der App läuft die echte Abgleich-Erweiterung. Prüft „Rückgängig“ und alte Bewertungen.
//   node tests/abgleich.mjs <Ordner mit altem dist> <Ordner mit neuem dist>     (unter einer Minute)
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { idsVon, laden, sicherung } from './ablauf/gemeinsam.mjs'
import { chromium } from './stumm.mjs'

const [, , alt, neu] = process.argv
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' }
const liefern = (ordner, port) =>
  createServer((a, r) => {
    const d = join(ordner, normalize(decodeURIComponent(a.url.split('?')[0])))
    const f = existsSync(d) && statSync(d).isDirectory() ? join(d, 'index.html') : d
    if (!existsSync(f)) return r.writeHead(404).end()
    r.writeHead(200, { 'content-type': TYP[extname(f)] ?? 'application/octet-stream' })
    createReadStream(f).pipe(r)
  }).listen(port)
const server = [liefern(neu, 4295), liefern(alt, 4296)]
let schlecht = 0
const pruefe = (ok, text) => { console.log(`${ok ? '✓' : '✗'} ${text}`); if (!ok) schlecht++ }

// Nachgestellter Server: jede Änderung mit fortlaufender Nummer; jedes Gerät bekommt alles, was es noch nicht hat
const verlauf = []
const getrennt = new Set() // Geräte ohne Netz
const browser = await chromium.launch()
async function geraet(name, url) {
  const k = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'de-DE', serviceWorkers: 'block' })
  await k.routeWebSocket(/dexie\.cloud/, () => {})
  await k.route(/dexie\.cloud/, async (r) => {
    if (getrennt.has(name)) return r.abort()
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': url.slice(0, -1), 'access-control-allow-headers': '*, authorization, content-type', 'access-control-allow-credentials': 'true' } })
    if (!r.request().url().endsWith('/sync')) return r.fulfill({ status: 404 })
    const b = JSON.parse(r.request().postData())
    const angemeldet = !!r.request().headers().authorization // vorher kennt der Server den Nutzer und seinen Bereich nicht
    const ab = Number(b.lastPull?.serverRevision ?? 0)
    const fehlt = !angemeldet ? [] : verlauf.slice(ab).filter((v) => v.von !== b.clientIdentity).flatMap((v) => v.changes)
    if (b.changes.some((c) => c.muts.length)) verlauf.push({ von: b.clientIdentity, changes: b.changes })
    return r.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': url.slice(0, -1), 'access-control-allow-credentials': 'true' },
      body: JSON.stringify({ serverRevision: String(angemeldet ? verlauf.length : 0), dbId: 'test', realms: angemeldet ? ['test'] : [], inviteRealms: [], schema: b.schema, changes: fehlt, rejections: [] }),
    })
  })
  const s = await k.newPage()
  s.setDefaultTimeout(10000)
  s.on('pageerror', (e) => pruefe(false, `${name} ABSTURZ ${e.message}`))
  await s.goto(url)
  await s.waitForSelector('.szene')
  const g = {
    s,
    async anmelden() {
      await s.evaluate(async () => {
        const d = await new Promise((r) => { const o = indexedDB.open('hiligaynon-trainer'); o.onsuccess = () => r(o.result) })
        const t = d.transaction('$logins', 'readwrite')
        t.objectStore('$logins').put({ userId: 'test', claims: { sub: 'test' }, email: 'test@example.com', name: 'test', isLoggedIn: true, accessToken: 'x', accessTokenExpiration: new Date(Date.now() + 9e8), refreshToken: 'x', license: { type: 'prod', status: 'ok' }, data: {}, lastLogin: new Date() })
        await new Promise((r) => (t.oncomplete = r))
        d.close()
      })
      await g.holen()
    },
    /** Neu öffnen: Dabei gleicht die App ab */
    async holen() {
      await s.reload()
      // Die App öffnet sich dort, wo sie war
      await s.locator('.tab').first().click()
      await s.waitForSelector('.szene')
      await g.ruhe()
    },
    /** Warten, bis keine Änderung mehr auf den Versand wartet */
    async ruhe() {
      for (let i = 0; i < 60; i++) {
        await s.waitForTimeout(150)
        const offen = await s.evaluate(async () => {
          const d = await new Promise((r) => { const o = indexedDB.open('hiligaynon-trainer'); o.onsuccess = () => r(o.result) })
          let n = 0
          for (const t of [...d.objectStoreNames].filter((x) => x.endsWith('_mutations')))
            n += await new Promise((r) => { const o = d.transaction(t).objectStore(t).count(); o.onsuccess = () => r(o.result) })
          d.close()
          return n
        })
        if (!offen) return s.waitForTimeout(300)
      }
      pruefe(false, `${name}: Änderungen bleiben liegen`)
    },
    /** Alles Gelernte ohne die Felder, die der Abgleich selbst verwaltet */
    daten: () =>
      s.evaluate(async () => {
        const d = await new Promise((r) => { const o = indexedDB.open('hiligaynon-trainer'); o.onsuccess = () => r(o.result) })
        const aus = {}
        for (const t of ['karten', 'lernlog', 'lektionslog', 'einstellungen'])
          aus[t] = (await new Promise((r) => { const o = d.transaction(t).objectStore(t).getAll(); o.onsuccess = () => r(o.result) })).map(({ owner: _o, realmId: _r, $ts: _t, ...x }) => x)
        d.close()
        return JSON.stringify(aus, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v))
      }),
    async oeffnen() {
      await s.click('.tab:has-text("Vokabeln")')
      await s.click('.wiederholen-karte:not(:disabled)')
    },
  }
  return g
}

const a = await geraet('A (neu)', 'http://localhost:4295/')
await laden(a.s, await sicherung({ ids: idsVon(1, 'Begrüßung').slice(0, 4), faellig: true, einstellungen: { lernmodus: 'aufdecken', richtung: 'hil-de' } }))
await a.anmelden()
const b = await geraet('B (alt)', 'http://localhost:4296/')
await b.anmelden()
await b.holen()
const anfang = await a.daten()
pruefe(JSON.parse(anfang).karten.length === 8 && (await b.daten()) === anfang, 'B bekommt den ganzen Lernstand von A')

const antworte = async (taste) => {
  await a.s.waitForSelector('.kk-huelle')
  await a.s.keyboard.press(' ')
  await a.s.keyboard.press(taste)
  await a.s.waitForSelector('.rueckgaengig')
}
for (const [taste, text] of [['ArrowRight', 'gewusst'], ['ArrowLeft', 'nicht gewusst']]) {
  await a.oeffnen()
  await antworte(taste)
  await a.ruhe()
  await b.holen()
  pruefe((await b.daten()) === (await a.daten()) && (await b.daten()) !== anfang, `${text}: Antwort kommt auf B an`)
  await a.s.click('.rueckgaengig')
  await a.s.waitForSelector('.rueckgaengig', { state: 'detached' })
  await a.s.click('.schliessen')
  await a.ruhe()
  await b.holen()
  pruefe((await a.daten()) === anfang, `${text}: nach „Rückgängig“ auf A alles wie vorher`)
  pruefe((await b.daten()) === anfang, `${text}: nach „Rückgängig“ auch auf B alles wie vorher`)
}

// Ohne Netz geantwortet und zurückgenommen, erst danach abgeglichen
getrennt.add('A (neu)')
await a.oeffnen()
await antworte('ArrowRight')
await a.s.click('.rueckgaengig')
await a.s.waitForSelector('.rueckgaengig', { state: 'detached' })
await a.s.click('.schliessen')
getrennt.delete('A (neu)')
await a.holen()
await b.holen()
pruefe((await a.daten()) === anfang && (await b.daten()) === anfang, 'offline zurückgenommen: A und B wie vorher')

// Fassungen vor dem 26.12. bewerten noch mit „Schwer“: Das bleibt auf dem neuen Gerät so stehen
await b.oeffnen()
if (await b.s.waitForSelector('.steuerung .haupt', { timeout: 3000 }).catch(() => null)) {
  await b.s.click('.steuerung .haupt')
  await b.s.click('.bewertung.schwer')
  await b.s.waitForTimeout(300)
  await b.s.click('.schliessen')
  await b.ruhe()
  await a.holen()
  pruefe((await a.daten()) === (await b.daten()) && JSON.parse(await a.daten()).lernlog[0]?.bewertung === 2, 'alte Bewertung „Schwer“ von B bleibt auf A erhalten')
} else console.log('  (alte Fassung kennt kein „Schwer“ mehr, Teil übersprungen)')

await browser.close()
server.forEach((x) => x.close())
console.log(schlecht ? `✗ ${schlecht} Fehler` : 'Abgleich in Ordnung')
process.exit(schlecht ? 1 : 0)
