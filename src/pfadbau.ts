// Baut aus Wörtern, Grammatik-Halten und der festen Halt-Zuordnung den Lernpfad. Ohne Abhängigkeiten,
// damit App, Tests und Datenprüfung (scripts/check-data.mjs) genau dieselbe Logik benutzen.

export const MAX_WOERTER = 10 // neue Wörter pro Lektion (ergibt meist 8–10)
export const MAX_HALT = 60 // mehr Wörter nimmt ein Halt nicht auf, dann entsteht ein neuer am Linienende

export interface PfadWort {
  id: string
  stufe: number
  thema: string
}
export interface PfadGrammatik {
  id: string
  stufe: number
  nach_halt: number
}
export interface FesterHalt {
  id: string
  woerter: string[]
}
export interface RohHalt<W, G> {
  id: string
  stufe: number
  thema: string
  lektionen: W[][] // bei Grammatik-Halten leer
  grammatik?: G
}

/** Teilt eine Liste gleichmäßig in n Stücke (Größen unterscheiden sich höchstens um 1). */
export function teile<T>(liste: T[], n: number): T[][] {
  const stuecke: T[][] = []
  let start = 0
  for (let i = 0; i < n; i++) {
    const groesse = Math.floor(liste.length / n) + (i < liste.length % n ? 1 : 0)
    stuecke.push(liste.slice(start, start + groesse))
    start += groesse
  }
  return stuecke
}

const inLektionen = <T>(ws: T[]) => (ws.length ? teile(ws, Math.ceil(ws.length / MAX_WOERTER)) : [])

/**
 * Führt ähnliche Wörter (`gruppen`) nicht in derselben Lektion ein: Das spätere Wort der Gruppe rückt in eine spätere
 * Lektion desselben Halts. Es wandert nie nach vorn und nie in einen anderen Halt – so bleibt jede geschaffte Lektion
 * geschafft. Geht das nicht (letzte Lektion), stehen die beiden wenigstens an Anfang und Ende der Lektion.
 */
export function trenneAehnliche<W extends { id: string }>(lektionen: W[][], gruppen: string[][]): W[][] {
  const neu = lektionen.map((l) => [...l])
  const verwandt = (a: string, b: string) => a !== b && gruppen.some((g) => g.includes(a) && g.includes(b))
  const spaeter = (a: string, b: string) =>
    gruppen.some((g) => g.includes(a) && g.includes(b) && g.indexOf(a) > g.indexOf(b))
  neu.forEach((l, i) => {
    for (const w of l.slice()) {
      if (!l.some((x) => spaeter(w.id, x.id))) continue
      const ziel = neu
        .slice(i + 1)
        .filter((z) => z.length <= MAX_WOERTER && !z.some((x) => verwandt(x.id, w.id)))
        .sort((a, b) => a.length - b.length)[0]
      l.splice(l.indexOf(w), 1)
      if (ziel) ziel.push(w)
      else {
        l.push(w)
        const erstes = l.find((x) => spaeter(w.id, x.id))!
        l.splice(l.indexOf(erstes), 1)
        l.unshift(erstes)
      }
    }
  })
  return neu
}

/**
 * `fest` (data/pfad/halte.json) legt für die bestehenden Wörter Halt und Reihenfolge fest. Neue Wörter, die dort
 * nicht stehen, kommen als eigene Lektionen in den letzten Halt ihres Themas; ist er voll oder gibt es keinen,
 * entsteht ein neuer Halt am Ende der Linie. So verschiebt sich für niemanden etwas.
 */
export function bauePfad<W extends PfadWort, G extends PfadGrammatik>(
  woerter: W[],
  grammatik: G[],
  fest: FesterHalt[],
  aehnliche: string[][] = [],
): RohHalt<W, G>[] {
  const nachId = new Map(woerter.map((w) => [w.id, w]))
  const vergeben = new Set<string>()
  const halte: (RohHalt<W, G> & { zahl: number })[] = []
  for (const f of fest) {
    const [stufe, thema] = f.id.split('-')
    const ws = f.woerter.map((id) => nachId.get(id)).filter((w): w is W => w !== undefined)
    ws.forEach((w) => vergeben.add(w.id))
    halte.push({ id: f.id, stufe: Number(stufe), thema, lektionen: inLektionen(ws), zahl: ws.length })
  }

  const neue = new Map<string, W[]>()
  for (const w of woerter) {
    if (vergeben.has(w.id)) continue
    const k = `${w.stufe}-${w.thema}`
    neue.set(k, [...(neue.get(k) ?? []), w])
  }
  for (const [k, ws] of neue) {
    const { stufe, thema } = ws[0]
    const eigene = halte.filter((h) => h.stufe === stufe && h.thema === thema)
    const letzter = eigene.at(-1)
    let rest = ws
    if (letzter) {
      const passt = rest.slice(0, Math.max(0, MAX_HALT - letzter.zahl))
      letzter.lektionen.push(...inLektionen(passt))
      letzter.zahl += passt.length
      rest = rest.slice(passt.length)
    }
    const gruppen = rest.length ? teile(rest, Math.ceil(rest.length / MAX_HALT)) : []
    gruppen.forEach((g, i) =>
      halte.push({
        id: `${k}-${eigene.length + i + 1}`,
        stufe,
        thema,
        lektionen: inLektionen(g),
        zahl: g.length,
      }),
    )
  }

  const pfad: RohHalt<W, G>[] = []
  for (const stufe of [...new Set(halte.map((h) => h.stufe))].sort((a, b) => a - b)) {
    const linie: RohHalt<W, G>[] = halte
      .filter((h) => h.stufe === stufe)
      .map(({ zahl: _zahl, ...h }) => ({ ...h, lektionen: trenneAehnliche(h.lektionen, aehnliche) }))
    // Grammatik-Halte hinter den n-ten Vokabelhalt der Linie setzen (von hinten, damit die Zählung stimmt)
    const hier = grammatik
      .filter((g) => g.stufe === stufe)
      .sort((a, b) => b.nach_halt - a.nach_halt || b.id.localeCompare(a.id))
    for (const g of hier)
      linie.splice(Math.min(g.nach_halt, linie.length), 0, {
        id: `g-${g.id}`,
        stufe,
        thema: 'Grammatik',
        lektionen: [],
        grammatik: g,
      })
    pfad.push(...linie)
  }
  return pfad
}
