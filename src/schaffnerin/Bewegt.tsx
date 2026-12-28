// Die Figur in Bewegung. Zeichnet nur sich selbst neu und nur, solange sie da ist; bei „weniger Bewegung“ steht sie still.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Schaffnerin } from './figur'
import { Puppe, stehend, type Eigenheit, type Haltung, type Lage, type MUND } from './puppe'

export function Bewegt({ haltung, text, miene, nach, wunsch }: {
  haltung: Haltung
  /** Was sie gerade sagt; null: Sie hört nur zu */
  text: string | null
  miene?: keyof typeof MUND
  /** Richtung zu dem, worauf sie zeigt, in Grad */
  nach?: number
  /** Vorschau: diese Eigenheit jetzt zeigen */
  wunsch?: { was: Eigenheit; nr: number }
}) {
  const still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  // Sie kommt schon in ihrer ersten Haltung herein
  const [puppe] = useState(() => new Puppe(haltung))
  const [lage, setLage] = useState<Lage>(() => puppe.lage())
  const richtung = useRef(nach)
  useEffect(() => { richtung.current = nach })
  useEffect(() => { puppe.sagen(haltung, text, miene, richtung.current) }, [puppe, haltung, text, miene])
  useEffect(() => { if (wunsch) puppe.zeigen(wunsch.was) }, [puppe, wunsch])
  useEffect(() => {
    if (still) return
    let [bild, vorher] = [0, performance.now()]
    const los = (t: number) => {
      puppe.schritt(t - vorher)
      vorher = t
      setLage(puppe.lage())
      bild = requestAnimationFrame(los)
    }
    bild = requestAnimationFrame(los)
    return () => cancelAnimationFrame(bild)
  }, [puppe, still])
  return <Schaffnerin lage={still ? stehend(haltung, miene, nach) : lage} />
}
