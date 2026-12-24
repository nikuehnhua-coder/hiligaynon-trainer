// Sätze aus data/saetze/*.json und ihre Auswahl für eine Lektion. Neue Sätze brauchen keine Codeänderung.
import type { Lektion } from './lernpfad'
import { partnerVon, type Gruppe } from './aehnlich'
import { andersRichtig, bedeutungsTeile, heisst, mischen, normal, statt, verwechselbar } from './pruefen'
import { kern, pruefeSatz, stelleVon, zerlege, type Satz, type SatzPruefung, type SatzTeil } from './satzlogik'
import type { Karte } from './db'
import { alleGrammatik } from './grammatikDaten'
import { alleWoerter, wortNachId, type Wort } from './vokabeln'
import { SICHER_TAGE, type WortStand } from './wortstand'
import { tx } from './sprache'

const dateien = import.meta.glob<Satz[]>('../data/saetze/linie*.json', { eager: true, import: 'default' })

export const alleSaetze: Satz[] = Object.keys(dateien)
  .sort()
  .flatMap((p) => dateien[p])

/** Alle einzelnen Wörter des Wortschatzes – ein anderes echtes Wort ist kein Tippfehler. */
export const bekannteKerne = new Set([
  ...alleWoerter.flatMap((w) => zerlege(w.hil.replace(/[;/]/g, ' ')).map((t) => kern(t.text))),
  ...alleGrammatik.flatMap((g) => (g.bringt_bei ?? []).map(kern)),
])

const LUECKEN = 5
const GANZE = 4

export interface LueckenAufgabe {
  satz: Satz
  wort: Wort
}
export interface SatzPlan {
  luecken: LueckenAufgabe[]
  ganze: Satz[]
}

/** Alle Sätze, deren Wörter und Grammatik man kennt. */
export function moeglicheSaetze(bekannt: Set<string>, grammatik: Set<string>, saetze = alleSaetze): Satz[] {
  return saetze.filter(
    (s) => s.woerter.every((w) => bekannt.has(w)) && s.grammatik.every((g) => grammatik.has(g)),
  )
}

const TAG = 86400000
/** Wie dringend sollte ein bekanntes Wort wieder vorkommen? Bald fällig oder oft falsch = dringend. */
export function dringlichkeit(stand: WortStand | undefined, jetzt = Date.now()): number {
  if (!stand) return 0
  const tage = (stand.faellig - jetzt) / TAG
  return (tage <= 0 ? 3 : tage <= 3 ? 2 : tage <= 7 ? 1 : 0) + Math.min(3, stand.nochmal) + (stand.schwer ? 2 : 0)
}

/**
 * Stellt die Satzaufgaben einer Lektion zusammen: Lückensätze zu möglichst vielen verschiedenen Wörtern der
 * Lektion, danach ganze Sätze – zuerst mit neuen Wörtern, sonst mit älteren, die Auffrischung brauchen.
 */
export function satzPlan(
  lektion: Pick<Lektion, 'woerter'>,
  gelernt: Set<string>,
  grammatik: Set<string>,
  staende: Map<string, WortStand>,
  saetze = alleSaetze,
): SatzPlan {
  const eigene = new Set(lektion.woerter.map((w) => w.id))
  const moeglich = moeglicheSaetze(new Set([...gelernt, ...eigene]), grammatik, saetze)
  const punkte = new Map(
    moeglich.map((s) => [
      s.id,
      s.woerter.filter((w) => !eigene.has(w)).reduce((n, w) => n + dringlichkeit(staende.get(w)), 0) +
        s.schwierigkeit +
        (s.vertrauen === 'niedrig' ? 0 : 1) +
        Math.random() * 2,
    ]),
  )
  const beste = [...moeglich].sort((a, b) => punkte.get(b.id)! - punkte.get(a.id)!)
  const mitNeuem = beste.filter((s) => s.woerter.some((w) => eigene.has(w)))

  const luecken: LueckenAufgabe[] = []
  const benutzt = new Set<string>()
  const abgefragt = new Map<string, number>()
  // Jede Runde darf ein Wort einmal öfter vorkommen – so kommen erst alle Wörter einmal dran
  for (let runde = 1; runde <= 2 && luecken.length < LUECKEN; runde++)
    for (const satz of mitNeuem) {
      if (luecken.length >= LUECKEN) break
      if (benutzt.has(satz.id)) continue
      const wort = satz.woerter
        .filter((id) => eigene.has(id) && (abgefragt.get(id) ?? 0) < runde)
        .map((id) => wortNachId.get(id)!)
        .find((w) => w && luecke(satz, w))
      if (!wort) continue
      luecken.push({ satz, wort })
      benutzt.add(satz.id)
      abgefragt.set(wort.id, (abgefragt.get(wort.id) ?? 0) + 1)
    }

  const ganze: Satz[] = []
  const lang = (s: Satz) => zerlege(s.hil).length >= 2
  for (const liste of [mitNeuem.filter((s) => !benutzt.has(s.id)), beste.filter((s) => !benutzt.has(s.id)), mitNeuem])
    for (const s of liste) if (ganze.length < GANZE && lang(s) && !ganze.includes(s)) ganze.push(s)

  const leichtZuerst = (a: Satz, b: Satz) => a.schwierigkeit - b.schwierigkeit
  return { luecken: luecken.sort((a, b) => leichtZuerst(a.satz, b.satz)), ganze: ganze.sort(leichtZuerst) }
}

// ---------- Lückensätze ----------

export interface Luecke {
  vor: string
  loesung: string
  nach: string
  /** Vorsilbe, wenn das Wort gebeugt im Satz steht („mag“ in „magkaon“) */
  gebeugt: boolean
}

/** Schneidet das Wort aus dem Satz. Kommt es mehrfach vor, ist es keine gute Lücke. */
export function luecke(satz: Satz, wort: Wort): Luecke | null {
  const stelle = stelleVon(satz, wort)
  if (!stelle) return null
  const t = zerlege(satz.hil)
  const text = (von: number, bis: number) =>
    t
      .slice(von, bis)
      .map((x) => x.vor + x.text + x.nach)
      .join(' ')
  const raus = t.slice(stelle.von, stelle.von + stelle.laenge)
  const loesung = raus.map((x) => x.text).join(' ')
  const uebrig = [...t.slice(0, stelle.von), ...t.slice(stelle.von + stelle.laenge)]
  if (!uebrig.length || uebrig.some((x) => kern(x.text) === kern(loesung))) return null
  return {
    vor: (text(0, stelle.von) + ' ' + raus[0].vor).trimStart(),
    loesung,
    nach: raus.at(-1)!.nach + (stelle.von + stelle.laenge < t.length ? ' ' : '') + text(stelle.von + stelle.laenge, t.length),
    gebeugt: stelle.gebeugt,
  }
}

// ---------- Ähnliche Wörter im Satz ----------

export interface Ersatz {
  text: string // Wort oder gebeugte Form, wie sie im Satz stünde
  wort: Wort
  gruppe: Gruppe
}

/** Was an der Stelle von `form` ebenso passt: „luyag“ für „gusto“, „nagatrabaho“ für „nagaobra“. */
function ersatzFuer(form: string, gebeugt: boolean, wort: Wort): Ersatz[] {
  // „sini“ (dies) klingt wie „sine“ (Kino), ist aber ein anderes Wort: nur bei genau gleicher Schreibung tauschen
  if (!gebeugt && !wort.hil.split(/[;/]/).some((t) => normal(t) === normal(form))) return []
  return partnerVon(wort.id).flatMap(({ id, gruppe }) => {
    const w = wortNachId.get(id)
    // Mit Nuance nur bei gleicher Wortart, sonst passt es grammatisch nicht
    if (!w || (gruppe.art === 'nah' && w.wortart !== wort.wortart)) return []
    if (!gebeugt) return w.hil.split(/[;/]/).map((t) => ({ text: t.trim(), wort: w, gruppe }))
    const i = form.toLowerCase().indexOf(wort.hil.toLowerCase())
    if (!gruppe.gebeugt || i < 0) return []
    return [{ text: form.slice(0, i) + w.hil + form.slice(i + wort.hil.length), wort: w, gruppe }]
  })
}

/** Andere Wörter, die in die Lücke ebenso passen. */
export function lueckenErsatz(satz: Satz, wort: Wort): Ersatz[] {
  const l = luecke(satz, wort)
  return l ? ersatzFuer(l.loesung, l.gebeugt, wort) : []
}

/** Alle Fassungen eines Satzes, in denen ähnliche Wörter getauscht sind. */
export function andereFassungen(satz: Satz): { text: string; ersatz: Ersatz; fuer: Wort }[] {
  const fertig = new Map<string, { text: string; ersatz: Ersatz; fuer: Wort }>()
  const offen: { text: string; ab: number; erster?: { ersatz: Ersatz; fuer: Wort } }[] = [
    satz.hil,
    ...(satz.auch ?? []),
  ].map((text) => ({ text, ab: 0 }))
  while (offen.length && fertig.size < 60) {
    const { text, ab, erster } = offen.shift()!
    for (let i = ab; i < satz.woerter.length; i++) {
      const wort = wortNachId.get(satz.woerter[i])
      const stelle = wort && stelleVon({ hil: text, formen: satz.formen }, wort)
      if (!wort || !stelle) continue
      const t = zerlege(text)
      const form = t.slice(stelle.von, stelle.von + stelle.laenge).map((x) => x.text).join(' ')
      for (const ersatz of ersatzFuer(form, stelle.gebeugt, wort)) {
        const neu = [...t]
        neu.splice(stelle.von, stelle.laenge, {
          text: ersatz.text,
          vor: t[stelle.von].vor,
          nach: t[stelle.von + stelle.laenge - 1].nach,
        })
        const s = neu.map((x) => x.vor + x.text + x.nach).join(' ')
        const satzText = s.charAt(0).toUpperCase() + s.slice(1)
        const eintrag = { text: satzText, ...(erster ?? { ersatz, fuer: wort }) }
        if (!fertig.has(satzText)) fertig.set(satzText, eintrag)
        offen.push({ text: satzText, ab: i + 1, erster: erster ?? { ersatz, fuer: wort } })
      }
    }
  }
  return [...fertig.values()]
}

/** Passt das ähnliche Wort auch zur deutschen Vorgabe, ist es richtig; trifft es sie nur ungefähr, fast richtig. */
export const ersatzErgebnis = (e: Ersatz, satz: Satz) =>
  e.gruppe.art === 'gleich' || passtZurVorgabe(e.wort, satz) ? ('richtig' as const) : ('fast' as const)

/** Prüft einen ganzen Satz; ein ebenso passendes ähnliches Wort zählt als richtig, mit kurzem Hinweis. */
export function werteSatz(
  eingabe: string,
  satz: Satz,
  istWort?: (kern: string) => boolean,
): SatzPruefung & { grund?: string } {
  const andere = andereFassungen(satz)
  const p = pruefeSatz(eingabe, { hil: satz.hil, auch: [...(satz.auch ?? []), ...andere.map((a) => a.text)] }, istWort)
  const a = andere.find((x) => x.text === p.loesung)
  if (!a || p.ergebnis === 'falsch') return p
  return {
    ...p,
    ergebnis: ersatzErgebnis(a.ersatz, satz) === 'fast' ? 'fast' : p.ergebnis,
    grund: andersRichtig(a.ersatz.wort.hil, a.fuer.hil, a.ersatz.gruppe),
  }
}

const GANZER_SATZ_AB_TAGEN = 45
export type SatzFrage = { art: 'luecke' | 'satz'; satz: Satz }
/**
 * Beim Wiederholen: Wörter, die sicher sitzen, kommen in einem Satz dran, erst mit Lücke, bei noch größerem Abstand als
 * ganzer Satz. Nur Sätze, in denen alle anderen Wörter und die Grammatik bekannt sind. Sonst null = einzelne Karte.
 */
export function satzFrage(
  karte: Karte,
  stand: WortStand | undefined,
  bekannt: Set<string>,
  grammatik: Set<string>,
): SatzFrage | null {
  const wort = wortNachId.get(karte.wortId)
  if (!wort || karte.richtung !== 'de-hil' || !stand?.sicher || stand.schwer) return null
  // Eben falsch gewesen: Dann ist es bis auf Weiteres wieder eine einzelne Karte
  if (karte.fsrs.scheduledDays < SICHER_TAGE) return null
  const saetze = mischen(moeglicheSaetze(bekannt, grammatik).filter((s) => s.woerter.includes(wort.id) && luecke(s, wort)))
  // Geprüfte und belegte Sätze zuerst
  const satz = saetze.find((s) => s.vertrauen !== 'niedrig' || s.muttersprachler_geprueft) ?? saetze[0]
  if (!satz) return null
  const lang = saetze.filter((s) => zerlege(s.hil).length >= 3)
  if (karte.fsrs.scheduledDays >= GANZER_SATZ_AB_TAGEN && lang.length)
    return { art: 'satz', satz: lang.includes(satz) ? satz : lang[0] }
  return { art: 'luecke', satz }
}

/** War das gefragte Wort im ganzen Satz richtig, auch wenn der Satz es nicht war? */
export function wortImSatzRichtig(satz: Satz, wort: Wort, teile: SatzTeil[]): boolean {
  const s = stelleVon(satz, wort)
  if (!s) return false
  const soll = zerlege(satz.hil).slice(s.von, s.von + s.laenge).map((t) => kern(t.text))
  const ok = teile.filter((t) => t.art === 'ok').map((t) => kern(t.text))
  return soll.every((k) => ok.includes(k))
}

/** Steht die Bedeutung eines Worts in der Übersetzung des Satzes? Dann könnte es in die Lücke passen. */
export function passtZurVorgabe(w: Wort, satz: Satz): boolean {
  let vorgabe = vorgaben.get(satz.id)
  if (!vorgabe) {
    const teile = (text: string) => new Set(text.split(/[^\p{L}\p{N}’-]+/u).map(normal))
    vorgabe = { de: teile(satz.de), en: teile(satz.en) }
    vorgaben.set(satz.id, vorgabe)
  }
  const { de, en } = vorgabe
  return bedeutungsTeile(w, 'de').some((t) => de.has(t)) || bedeutungsTeile(w, 'en').some((t) => en.has(t))
}
const vorgaben = new Map<string, { de: Set<string>; en: Set<string> }>()

const alleFormen = new Map(alleSaetze.flatMap((s) => Object.entries(s.formen ?? {})))

/** Welches Wort steckt in einer gewählten Lücken-Antwort? Auch in gebeugten Formen („magkaon“ → kaon). */
export function wortZurForm(text: string, bekannt: Set<string>): Wort | undefined {
  const k = normal(text)
  const passend = alleWoerter.filter((w) => w.hil.split(/[;/]/).some((t) => normal(t) === k))
  const gebeugt = [...alleFormen].find(([f]) => normal(f) === k)?.[1]
  return passend.find((w) => bekannt.has(w.id)) ?? passend[0] ?? (gebeugt ? wortNachId.get(gebeugt) : undefined)
}

/** Was die falsche Antwort in der Lücke heißt; bei gebeugten Formen auch, zu welchem Wort sie gehört. */
export function stattForm(text: string, gesucht: Wort, bekannt: Set<string>): { wort: Wort; text: string } | undefined {
  const w = wortZurForm(text, bekannt)
  if (!w || w.id === gesucht.id) return undefined
  const grundform = w.hil.split(/[;/]/).some((t) => normal(t) === normal(text))
  return { wort: w, text: grundform ? statt(gesucht, w) : `${tx(`*${text}* kommt von *${w.hil}*.`, `*${text}* comes from *${w.hil}*.`)} ${heisst(w)}` }
}

/** Kurzer Beispielsatz zu einem Wort: der eigene, sonst einer aus den Sätzen, am liebsten mit lauter bekannten Wörtern. */
export function beispielFuer(wort: Wort, bekannt: Set<string>): { hil: string; text: string; unsicher: boolean } | null {
  if (wort.beispiel_hil && wort.beispiel_en)
    return { hil: wort.beispiel_hil, text: wort.beispiel_en, unsicher: wort.vertrauen === 'niedrig' }
  const punkte = (s: Satz) =>
    s.woerter.filter((w) => !bekannt.has(w)).length * 10 + (s.vertrauen === 'niedrig' ? 15 : 0) + zerlege(s.hil).length
  const s = alleSaetze.filter((x) => x.woerter.includes(wort.id)).sort((x, y) => punkte(x) - punkte(y))[0]
  return s ? { hil: s.hil, text: tx(s.de, s.en), unsicher: s.vertrauen === 'niedrig' && !s.muttersprachler_geprueft } : null
}

const VORSILBEN = ['nagapa', 'nagpa', 'magpa', 'mapa', 'gina', 'gin', 'naga', 'nag', 'mag', 'maka', 'naka', 'ga', 'ma', 'na']
const vorsilbe = (form: string, wort: Wort) => {
  const v = VORSILBEN.find((x) => kern(form) === kern(x) + kern(wort.hil))
  return v ?? null
}

/** Vier Antworten für die Lücke. Bekannte Wörter bevorzugt; gebeugte Formen nur gegen gleich gebeugte. */
export function lueckenOptionen(satz: Satz, wort: Wort, bekannt: Set<string>): string[] {
  const l = luecke(satz, wort)!
  const gross = (t: string) => (/^\p{Lu}/u.test(l.loesung) ? t.charAt(0).toUpperCase() + t.slice(1) : t)
  const imSatz = new Set(zerlege(satz.hil).map((t) => kern(t.text)))
  const optionen = new Map([[kern(l.loesung), l.loesung]])
  const dazu = (text: string) => {
    const k = kern(text)
    if (optionen.size < 4 && !optionen.has(k) && !imSatz.has(k)) optionen.set(k, gross(text))
  }
  if (l.gebeugt) {
    const v = vorsilbe(l.loesung, wort)
    const formen = mischen([...alleFormen]).filter(([, id]) => {
      const w = wortNachId.get(id)
      return w && id !== wort.id && !verwechselbar(w, wort) && !passtZurVorgabe(w, satz)
    })
    const gleiche = formen.filter(([f, id]) => vorsilbe(f, wortNachId.get(id)!) === v)
    ;[...gleiche.filter(([, id]) => bekannt.has(id)), ...gleiche, ...formen].forEach(([f]) => dazu(f))
  }
  const kandidaten = mischen(alleWoerter).filter(
    (w) => w.id !== wort.id && !verwechselbar(w, wort) && !passtZurVorgabe(w, satz),
  )
  const stufen = [
    (w: Wort) => bekannt.has(w.id) && w.wortart === wort.wortart && w.thema === wort.thema,
    (w: Wort) => bekannt.has(w.id) && w.wortart === wort.wortart,
    (w: Wort) => bekannt.has(w.id),
    (w: Wort) => w.stufe === wort.stufe && w.wortart === wort.wortart,
  ]
  for (const s of stufen)
    for (const w of kandidaten) {
      if (optionen.size >= 4) break
      if (s(w)) dazu(w.hil)
    }
  return mischen([...optionen.values()])
}

// ---------- Satz aus Bausteinen ----------

const namen = new Set<string>()
for (const s of alleSaetze) for (const t of zerlege(s.hil).slice(1)) if (/^\p{Lu}/u.test(t.text)) namen.add(t.text)

/** Großschreibung nur für Namen – sonst verrät der große Anfangsbuchstabe das erste Wort. */
export const steinText = (t: string) => (namen.has(t) || t === t.toUpperCase() ? t : t.charAt(0).toLowerCase() + t.slice(1))

const HILFSWOERTER = ['si', 'ang', 'sang', 'sa', 'nga', 'mga', 'ni', 'kay']

/** Bausteine eines Satzes plus bis zu zwei falsche, die keine andere richtige Antwort ergeben. */
export function bausteine(satz: Satz, bekannt: Set<string>, grammatik: Set<string>): string[] {
  const richtige = zerlege(satz.hil).map((t) => steinText(t.text))
  const inVarianten = new Set([satz.hil, ...(satz.auch ?? [])].flatMap((x) => zerlege(x).map((t) => kern(t.text))))
  const extra: string[] = []
  const gelerntesHilfswort = new Set(
    alleGrammatik.filter((g) => grammatik.has(g.id)).flatMap((g) => (g.bringt_bei ?? []).map(kern)),
  )
  // „sang“ nach gusto ist freiwillig und wäre daher kein falscher Baustein
  const frei = (h: string) => !(h === 'sang' && inVarianten.has('gosto'))
  const hilfe = mischen(HILFSWOERTER).find((h) => gelerntesHilfswort.has(kern(h)) && !inVarianten.has(kern(h)) && frei(h))
  if (hilfe && richtige.length >= 3) extra.push(hilfe)
  const eigene = satz.woerter.map((id) => wortNachId.get(id)!).filter(Boolean)
  const fremd = mischen(alleWoerter.filter((w) => bekannt.has(w.id))).find(
    (w) =>
      !/[\s;/]/.test(w.hil) &&
      eigene.some((x) => x.wortart === w.wortart) &&
      !inVarianten.has(kern(w.hil)) &&
      !eigene.some((x) => verwechselbar(x, w)) &&
      !passtZurVorgabe(w, satz) &&
      !['Pronomen', 'Partikel', 'Adverb'].includes(w.wortart ?? ''),
  )
  if (fremd) extra.push(steinText(fremd.hil))
  // Nie schon in der richtigen Reihenfolge anbieten
  const ziel = richtige.join(' ')
  let steine = mischen([...richtige, ...extra])
  for (let i = 0; i < 20 && steine.filter((t) => !extra.includes(t)).join(' ') === ziel; i++)
    steine = mischen(steine)
  return steine
}
