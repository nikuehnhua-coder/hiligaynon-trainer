// Zerlegt einen Grammatik-Halt in einzelne Prüfstücke: Erklärkarten, Beispielsätze, Übungen. Ohne Oberfläche und ohne
// weitere Module, damit auch scripts/pruefung-einarbeiten.mjs dieselben Stücke bekommt.
import type { Grammatik, Text } from './grammatikDaten'

export interface GrammatikStueck {
  id: string
  hil: string
  en: string
  karte?: { text: string; tabelle: [string, string][]; tipp?: string; beispiele: { hil: string; en: string }[] }
  zu?: string // Beispiel: Titel der Karte, zu der es gehört
  frage?: string // Übung: die Frage, hil ist dann die richtige Antwort
  hinweise: string[] // was die Übung außerdem behauptet
}

const text = (t: string | Text) => (typeof t === 'string' ? t : t.en)

export function grammatikStuecke(g: Grammatik): GrammatikStueck[] {
  const id = g.id
  const liste: GrammatikStueck[] = []
  const saetze = new Map<string, GrammatikStueck>()
  const satz = (s: GrammatikStueck) => {
    const da = saetze.get(s.hil)
    if (da) return void da.hinweise.push(...s.hinweise) // denselben Satz nur einmal zeigen
    saetze.set(s.hil, s)
    liste.push(s)
  }
  g.karten.forEach((k, i) => {
    const tabelle = (k.tabelle ?? []).map(([hil, , en]): [string, string] => [hil, en])
    liste.push({
      id: `g-${id}-k${i}`,
      hil: k.titel.en,
      // Alles, was auf der Karte steht: Ändert sich davon etwas, gilt sie als neu
      en: [k.text.en, ...tabelle.map((z) => z.join(' = ')), ...(k.tipp ? [k.tipp.en] : [])].join('\n'),
      karte: { text: k.text.en, tabelle, tipp: k.tipp?.en, beispiele: (k.beispiele ?? []).map(({ hil, en }) => ({ hil, en })) },
      hinweise: [],
    })
    k.beispiele?.forEach((b, j) => satz({ id: `g-${id}-k${i}-b${j}`, hil: b.hil, en: b.en, zu: k.titel.en, hinweise: [] }))
  })
  g.uebungen.forEach((u, i) => {
    const nr = `g-${id}-u${i}`
    if (u.art === 'bausteine')
      satz({ id: nr, hil: u.hil, en: u.en, hinweise: u.auch?.length ? [`We also accept: *${u.auch.join('* or *')}*`] : [] })
    else if (u.art === 'luecke') {
      const andere = u.optionen.filter((o) => o !== u.richtig)
      satz({
        id: nr,
        hil: u.satz.replace('___', u.richtig),
        en: u.en,
        hinweise: [`Learners must choose *${u.richtig}* here. We count *${andere.join('*, *')}* as wrong.`],
      })
    } else
      liste.push({
        id: nr,
        hil: text(u.optionen[u.richtig]),
        en: u.frage.en,
        frage: u.frage.en,
        hinweise: [`We count as wrong: *${u.optionen.filter((_, j) => j !== u.richtig).map(text).join('* · *')}*`],
      })
  })
  return liste
}
