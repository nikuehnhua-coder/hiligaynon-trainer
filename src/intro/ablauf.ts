import type { Landeplatz } from './buehne.ts'
import type { Zeichnung } from './zeichner.ts'

export type Meldung = 'da' | 'morgen' | 'name' | 'ende' | 'oeffnet' | 'zu' | 'geht nicht'
export interface Masse { b: number; h: number; d: number }

/**
 * Spielt das Intro ab. Hängt das Gerät kurz, läuft die Zeit langsamer weiter statt zu springen. Zu langsam: gröber zeichnen.
 * Nach „ende“ lebt das Standbild weiter, bis `oeffnen` kommt: Dann wandert die Sonne in die Szene.
 */
export function ablauf(z: Zeichnung, { b, h, d, ruhig, tempo = 1 }: Masse & { ruhig: boolean; tempo?: number }, melden: (m: Meldung) => void) {
  const ZEIT = z.zeit
  if (ruhig) {
    // „Bewegung reduzieren“: nur die fertige Sonne
    z.bild(ZEIT.steht, true)
    for (const m of ['da', 'morgen', 'name'] as const) melden(m)
    setTimeout(() => melden('ende'), 1600)
    return { oeffnen: () => melden('zu'), stopp: () => {}, laden: (n: number) => (z.laden(n), z.bild(ZEIT.steht, true)), groesse: (m: Masse) => (z.groesse(m.b, m.h, m.d), z.bild(ZEIT.steht, true)) }
  }
  const offen: [Meldung, number][] = [['da', z.ab], ['morgen', ZEIT.morgen ?? ZEIT.scheibe! + 0.35], ['name', ZEIT.name], ['ende', ZEIT.ende]]
  let [t, vorher, bilder, summe, an, ueber] = [z.ab, 0, 0, 0, true, -1]
  const schritt = (jetzt: number) => {
    if (!an) return
    const dt = vorher ? jetzt - vorher : 0
    vorher = jetzt
    const weiter = (Math.min(dt, 50) / 1000) * tempo
    t += weiter
    if (++bilder > 6 && bilder <= 26) summe += dt
    if (bilder === 26 && summe / 20 > 24 && d > 1) z.groesse(b, h, (d = 1))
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
    requestAnimationFrame(schritt)
  }
  requestAnimationFrame(schritt)
  return {
    oeffnen(ziel: Landeplatz | null) {
      z.zielen(ziel)
      ueber = 0
    },
    stopp: () => void (an = false),
    laden: (n: number) => z.laden(n),
    groesse: (m: Masse) => ([b, h] = [m.b, m.h], z.groesse(b, h, Math.min(d, m.d))),
  }
}
