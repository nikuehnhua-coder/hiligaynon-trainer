import { ZEIT, type Zeichnung } from './zeichner.ts'

export type Meldung = 'da' | 'morgen' | 'name' | 'ende' | 'geht nicht'

/** Spielt das Intro ab. Hängt das Gerät kurz, läuft die Zeit langsamer weiter statt zu springen. Zu langsam: gröber zeichnen. */
export function ablauf(z: Zeichnung, { b, h, d, ruhig }: { b: number; h: number; d: number; ruhig: boolean }, melden: (m: Meldung) => void) {
  if (ruhig) {
    // „Bewegung reduzieren“: nur die fertige Sonne
    z.bild(ZEIT.steht, true)
    for (const m of ['da', 'morgen', 'name'] as const) melden(m)
    setTimeout(() => melden('ende'), 1600)
    return () => {}
  }
  const offen: [Meldung, number][] = [['da', 0], ['morgen', ZEIT.scheibe + 0.35], ['name', ZEIT.name], ['ende', ZEIT.ende]]
  let [t, vorher, bilder, summe, an] = [0, 0, 0, 0, true]
  const schritt = (jetzt: number) => {
    if (!an) return
    const dt = vorher ? jetzt - vorher : 0
    vorher = jetzt
    t += Math.min(dt, 50) / 1000
    if (++bilder > 6 && bilder <= 26) summe += dt
    if (bilder === 26 && summe / 20 > 24 && d > 1) z.groesse(b, h, (d = 1))
    z.bild(t)
    while (offen.length && t >= offen[0][1]) melden(offen.shift()![0])
    requestAnimationFrame(schritt)
  }
  requestAnimationFrame(schritt)
  return () => (an = false)
}
