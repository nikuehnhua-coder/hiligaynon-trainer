import type { Landeplatz } from './buehne.ts'
import { browserTakt } from './takt.ts'
import type { Zeichnung } from './zeichner.ts'

export type Meldung = 'da' | 'morgen' | 'name' | 'ruht' | 'ende' | 'oeffnet' | 'zu' | 'geht nicht'
/** Braucht ein Bild länger, wird gröber gezeichnet (60 Bilder je Sekunde lassen 16 ms) */
const LANGSAM_MS = 11
export interface Masse { b: number; h: number; d: number }

/**
 * Spielt das Intro ab. Hängt das Gerät kurz, läuft die Zeit langsamer weiter statt zu springen. Wie fein gezeichnet wird, steht vor dem
 * ersten Bild fest (`probe`), unterwegs ändert es sich nie.
 * `wartet`: Den Flug zeigen die Ebenen (ebenen.ts); hier geht es erst mit `los` weiter, genau dort, wo sie gerade sind.
 * Nach „ende“ lebt das Standbild weiter, bis `oeffnen` kommt: Dann wandert die Sonne in die Szene.
 */
export function ablauf(z: Zeichnung, { b, h, d, ruhig, tempo = 1, wartet = false }: Masse & { ruhig: boolean; tempo?: number; wartet?: boolean }, melden: (m: Meldung) => void, takt = browserTakt) {
  const ZEIT = z.zeit
  if (ruhig) {
    // „Bewegung reduzieren“: nur die fertige Sonne
    z.bild(ZEIT.steht, true)
    for (const m of ['da', 'morgen', 'name'] as const) melden(m)
    setTimeout(() => melden('ende'), 1600)
    return { oeffnen: () => melden('zu'), stopp: () => {}, laden: (n: number) => (z.laden(n), z.bild(ZEIT.steht, true)), groesse: (m: Masse) => (z.groesse(m.b, m.h, m.d), z.bild(ZEIT.steht, true)), los: () => {}, vorbereiten: () => {} }
  }
  const offen: [Meldung, number][] = [['da', z.ab], ['morgen', ZEIT.morgen ?? ZEIT.scheibe! + 0.35], ['name', ZEIT.name], ['ruht', ZEIT.name + 0.5], ['ende', ZEIT.ende]]
  // Ein langsames Gerät zeichnet von Anfang an gröber
  if (!wartet && d > 1 && z.probe && z.probe() > LANGSAM_MS) z.groesse(b, h, (d = 1))
  let [t, vorher, an, ueber] = [z.ab, 0, !wartet, -1]
  const schritt = (jetzt: number) => {
    if (!an) return
    const dt = vorher ? jetzt - vorher : 0
    vorher = jetzt
    const weiter = (Math.min(dt, 50) / 1000) * tempo
    t += weiter
    if (ueber < 0) z.bild(t)
    else {
      if (ueber === 0) melden('oeffnet')
      ueber = Math.min(1, ueber + weiter / ZEIT.uebergang)
      z.bild(t, false, ueber)
      if (ueber === 1) {
        an = false
        return melden('zu')
      }
    }
    while (offen.length && t >= offen[0][1]) melden(offen.shift()![0])
    takt.naechstes(schritt)
  }
  if (an) takt.naechstes(schritt)
  return {
    /** Schon einmal zeichnen, solange nichts drängt: Beim ersten Mal richtet sich die Grafikkarte noch ein */
    vorbereiten: () => { if (!an) z.bild(ZEIT.steht) },
    los(ab: number) {
      if (an) return
      ;[t, an, vorher] = [ab, true, 0]
      while (offen.length && t >= offen[0][1]) offen.shift()
      z.bild(t)
      takt.naechstes(schritt)
    },
    oeffnen(ziel: Landeplatz | null) {
      z.zielen(ziel)
      // Schon unterwegs (Fenster geändert): nur neu zielen
      if (ueber < 0) ueber = 0
    },
    stopp: () => void (an = false),
    laden: (n: number) => z.laden(n),
    groesse: (m: Masse) => ([b, h] = [m.b, m.h], z.groesse(b, h, Math.min(d, m.d))),
  }
}
