import { describe, expect, it } from 'vitest'
import { amRand, angekommen, feder, GEFUEHLE, Nachlauf, Rollen, zahm, zielHalt } from '../src/strasse/neu/wischregeln'

describe('ein Wisch, ein Halt', () => {
  it('egal wie schnell und wie weit', () => {
    for (const v of [0.3, 1, 2.5, 6, 40]) for (const zug of [0.02, 0.3, 1, 4]) {
      expect(zielHalt({ von: 5, zug, v, letzter: 12 })).toBe(6)
      expect(zielHalt({ von: 5, zug: -zug, v: -v, letzter: 12 })).toBe(4)
    }
    expect(zielHalt({ von: 5, zug: 3.4, v: 0, letzter: 12 })).toBe(6)
  })
  it('bleibt bei kurzem Ziehen, beim Zurückziehen und an den Enden', () => {
    expect(zielHalt({ von: 5, zug: 0.1, v: 0.1, letzter: 12 })).toBe(5)
    expect(zielHalt({ von: 5, zug: 0.6, v: -1, letzter: 12 })).toBe(5)
    expect(zielHalt({ von: 12, zug: 1, v: 3, letzter: 12 })).toBe(12)
    expect(zielHalt({ von: 0, zug: -1, v: -3, letzter: 12 })).toBe(0)
  })
})

describe('Ausrollen nach dem Loslassen', () => {
  const lauf = (rest: number, v: number, dt: number, frei?: (r: Rollen) => number) => {
    const r = new Rollen(rest, v)
    const l = [{ rest, v }]
    for (let i = 0; i < 1000 && !r.da; i++) { r.schritt(dt, frei?.(r)); l.push({ rest: r.rest, v: r.v }) }
    return l
  }
  it('ist die Feder von früher: nimmt nach dem Loslassen Fahrt auf und läuft lang und weich aus', () => {
    // seine Vorgabe vom 29.12.: 330 Punkte Weg, Tempo 0,8
    expect(feder(330, 0.8, 50)[1]).toBeCloseTo(1.08, 1)
    expect(feder(330, 0.8, 600)[1]).toBeCloseTo(0.07, 1)
    expect(GEFUEHLE.frueher).toBe(0.0085)
    expect(GEFUEHLE.weicher).toBeLessThan(GEFUEHLE.frueher)
    expect(GEFUEHLE.straffer).toBeGreaterThan(GEFUEHLE.frueher)
  })
  it('kommt in jede Richtung und bei jeder Bildrate an, ohne abzubrechen', () => {
    for (const v of [0.4, 0.8, 1.5, 3, 6]) for (const d of [90, 250, 330]) for (const dt of [8, 16.7, 33]) for (const s of [1, -1]) {
      const l = lauf(d * s, v * s, dt)
      expect(Math.abs(l.at(-1)!.rest)).toBeLessThan(0.35)
      expect(Math.abs(l.at(-2)!.v)).toBeLessThan(0.04)
      // Auch ein sehr kräftiger Wisch fährt den Halt nur ein kleines Stück über
      expect(Math.min(...l.map((q) => q.rest * s))).toBeGreaterThan(-36)
      expect(l.length * dt).toBeLessThan(2000)
    }
  })
  it('rechnet Bild für Bild und als fertige Kurve dasselbe', () => {
    const r = new Rollen(330, 0.8)
    for (let t = 16; t < 900; t += 16) {
      r.schritt(16)
      const [rest, v] = feder(330, zahm(330, 0.8), t)
      expect(r.rest).toBeCloseTo(rest, 6)
      expect(r.v).toBeCloseTo(v, 6)
      if (angekommen(rest, v)) break
    }
  })
  it('kommt auch ohne Schwung, mit falschem Schwung und bei winzigem Schwung an', () => {
    for (const v of [0, 0.02, -1.5]) { const l = lauf(300, v, 16.7); expect(Math.abs(l.at(-1)!.rest)).toBeLessThan(0.35); expect(l.length * 16.7).toBeLessThan(2400) }
  })
  it('fährt nie in noch nicht Gezeichnetes und bremst davor weich', () => {
    // Der Rand steht 120 Einheiten vor dem Ziel und verschwindet nach einer Weile
    let n = 0
    const l = lauf(300, 1.5, 16.7, (r) => (n++ < 60 ? Math.max(0, r.rest - 120) : Infinity))
    expect(Math.min(...l.slice(0, 60).map((q) => q.rest))).toBeGreaterThanOrEqual(120 - 1e-6)
    l.slice(1, 60).forEach((q, i) => expect(l[i].v - q.v).toBeLessThan(0.35))
    expect(Math.abs(l.at(-1)!.rest)).toBeLessThan(0.35)
  })
})

/** Nachlauf wie auf dem Mac: alle 8 ms eine Meldung, das Tempo fällt gleichmäßig */
const auslauf = (dx0: number, n = 160) => Array.from({ length: n }, (_, i) => ({ t: 1000 + i * 8, dx: Math.max(1, Math.round(dx0 * Math.exp(-i / 34))) }))
/** Der Rechner stockt: Meldungen innerhalb von `ms` kommen als eine an */
const stockt = (l: { t: number; dx: number }[], ab: number, ms: number) => {
  const drin = l.filter((e) => e.t >= ab && e.t < ab + ms)
  return [...l.filter((e) => e.t < ab), { t: drin.at(-1)!.t, dx: drin.reduce((s, e) => s + e.dx, 0) }, ...l.filter((e) => e.t >= ab + ms)]
}
const zaehle = (l: { t: number; dx: number }[]) => {
  const n = new Nachlauf()
  let [vor, neu] = [l[0].t - 8, 0]
  for (const [i, e] of l.entries()) {
    const tempo = Math.abs(e.dx) / Math.max(8, Math.min(400, e.t - vor))
    vor = e.t
    if (i === 0) n.sperren(e.t, e.dx, tempo)
    else if (!n.schluckt(e.t, e.dx, tempo)) { neu++; n.sperren(e.t, e.dx, tempo) }
  }
  return neu
}

describe('Nachlauf am Trackpad', () => {
  it('löst nie einen zweiten Halt aus, auch wenn der Rechner stockt', () => {
    for (const dx of [12, 40, 120, 400]) {
      expect(zaehle(auslauf(dx))).toBe(0)
      for (const ab of [1040, 1200, 1500, 1900]) for (const ms of [40, 120, 400]) expect(zaehle(stockt(auslauf(dx), ab, ms))).toBe(0)
      // Meldungen mal nach 8, mal nach 16 ms und leicht verrauscht
      expect(zaehle(auslauf(dx).filter((_, i) => i % 5 !== 3).map((e, i) => ({ ...e, dx: e.dx + (i % 3) - 1 || 1 })))).toBe(0)
    }
  })
  it('der Finger wird nach dem Zählen noch schneller: bleibt ein Wisch', () => {
    const l = [10, 20, 34, 50, 70, 90, 100, 100].map((dx, i) => ({ t: 900 + i * 8, dx }))
    expect(zaehle([...l, ...auslauf(96)])).toBe(0)
  })
  it('ein neuer Wisch wird erkannt: nach dem Anhalten und in die andere Richtung', () => {
    const l = auslauf(90, 60)
    const neu = [1, 3, 8, 16, 28, 40].map((dx, i) => ({ t: l.at(-1)!.t + 60 + i * 8, dx }))
    expect(zaehle([...l, ...neu])).toBe(1)
    expect(zaehle([...l.slice(0, 12), ...neu.map((e, i) => ({ t: l[12].t + i * 8, dx: -e.dx }))])).toBe(1)
  })
})

describe('Straßenende', () => {
  it('hält die Kamera nah am Ende, wie viel Schwung auch kommt, und springt dabei nicht', () => {
    expect(amRand(500, 0, 1000)).toBe(500)
    expect(amRand(-60, 0, 1000)).toBe(-60)
    let vor = 0
    for (let k = 0; k > -900; k -= 5) {
      const jetzt = amRand(k, 0, 1000)
      expect(jetzt).toBeGreaterThan(-125)
      expect(vor - jetzt).toBeLessThan(5.001)
      expect(jetzt).toBeLessThanOrEqual(vor)
      vor = jetzt
    }
    expect(amRand(1900, 0, 1000)).toBeLessThan(1125)
  })
})
