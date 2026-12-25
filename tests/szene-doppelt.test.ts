// Auf einer Linie kommt nichts zweimal vor: kein Laden, keine Feldszene, kein Vordergrund, kein Motiv am Ufer. Nachbarn der Wahrzeichen
// stehen in den Ortsbildern (strasse/neu/ort1–5, schulen); beim Verschieben eines Orts auf eine andere Linie fällt hier jede Dopplung auf.
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement, Fragment } from 'react'
import { expect, test } from 'vitest'
import { LINIEN } from '../src/linien'
import { halteDerLinie } from '../src/route'
import { halteMitSzene } from '../src/strasse/szenen'
import { stationenDer, type Station } from '../src/strasse/neu/stationen'

const stationen = (linie: number): { name: string; s: Station }[] => {
  const infos = halteMitSzene(linie)
  return stationenDer(linie, infos).map((s, i) => ({ name: `${infos[i].ort}${infos[i].grammatik ? ' (Schule)' : ''}`, s }))
}
/** Sonderbauten auf dem Land, die man wiedererkennt; Hütten, Bäume und Gärten dürfen sich wiederholen */
const EINMALIG = new Set(['halle', 'hacienda', 'hall', 'gesund', 'schule', 'muehle', 'plantage', 'mangostand', 'stand', 'kapelleB', 'kapelleG', 'kapelleR'])

for (const linie of Object.keys(LINIEN).map(Number).filter((l) => halteDerLinie(l).length)) {
  test(`Linie ${linie}: nichts kommt zweimal vor`, () => {
    expect(stationen(linie).length).toBe(halteDerLinie(linie).length)
    const gesehen = new Map<string, string>()
    const doppelt: string[] = []
    const merke = (was: string, wo: string) => {
      const vorher = gesehen.get(was)
      if (vorher && vorher !== wo) doppelt.push(`${was}: ${vorher} und ${wo}`)
      gesehen.set(was, wo)
    }
    for (const { name, s } of stationen(linie)) {
      if (s.vorne && s.vorne !== 'nichts') merke(`Vordergrund ${s.vorne}`, name)
      // Zuckerrohr hat drei Ernteszenen nach dem Zufallswert (rohr.tsx); Teich und Pflaster leben von der Szene davor
      if (s.feld && !['see', 'platz', 'pflaster'].includes(s.feld)) merke(`Feld ${s.feld} ${s.feld === 'rohr' ? (s.saat % 7) % 3 : s.szene ?? 0}`, name)
      if (s.motiv) merke(`Ufer ${renderToStaticMarkup(createElement(Fragment, null, s.motiv(0))).length}`, name)
      for (const t of [...(s.links ?? []), ...(s.rechts ?? [])]) {
        if (t.art === 'haus' && t.name) merke(`Laden ${t.name}`, name)
        if (t.art === 'land' && EINMALIG.has(t.stueck)) merke(`Bau ${t.stueck}`, name)
      }
    }
    expect(doppelt).toEqual([])
  })
}
