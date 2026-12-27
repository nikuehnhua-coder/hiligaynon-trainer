// Verbindet die Startseite mit der Schaffnerin: Was ist los, was hat sie schon gesagt, ist gerade ein ruhiger Moment?
import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback, useEffect, useRef, useState } from 'react'
import { db, setzeEinstellung } from '../db'
import { gescrollt } from '../geraet'
import { nachIntro } from '../intro/buehne'
import { lerntag } from '../lerntag'
import { abgeschaltet, anlassWaehlen, auftrittAus, merkzettel, wunschHolen, type Anlass, type Lage, type SpruchArt } from './anlass'

/** So lange muss alles ruhig sein, bevor sie kommt. Die Kamerafahrt am Stau beginnt früher und geht vor */
const RUHE_MS = 1700
const SPRUCH_ANZAHL: Record<SpruchArt, number> = { halt: 5, pause: 4, stau: 4 }
const NAMEN = 'schaffnerin'

async function gemerktes() {
  const alles = await db.einstellungen.where('schluessel').startsWith(NAMEN).toArray()
  const m = new Map(alles.map((e) => [e.schluessel, e.wert]))
  const [lektion, antwort] = [await db.lektionslog.orderBy('zeit').last(), await db.lernlog.orderBy('zeit').last()]
  const letzte = Math.max(lektion?.zeit ?? 0, antwort?.zeit ?? 0)
  return {
    an: m.get(NAMEN) !== false,
    neu: !letzte && !(await db.karten.count()),
    begruesst: m.get('schaffnerin-begruesst') === true,
    linien: [...m.keys()].filter((k) => k.startsWith('schaffnerin-linie-')).map((k) => Number(k.slice(18))),
    faelligErklaert: m.get('schaffnerin-faellig') === true,
    zuletzt: (m.get('schaffnerin-zuletzt') as string | undefined) ?? null,
    spruch: Object.fromEntries((['halt', 'pause', 'stau'] as const).flatMap((a) => (typeof m.get(`schaffnerin-spruch-${a}`) === 'number' ? [[a, m.get(`schaffnerin-spruch-${a}`)]] : []))) as Lage['spruch'],
    letzte,
  }
}

export function useSchaffnerin({ ruhig, linie, faellig, fahrt, stau }: {
  /** Nichts anderes ist offen oder unterwegs */
  ruhig: boolean
  linie: number
  faellig: number
  fahrt: boolean
  stau: boolean
}) {
  const [aus, setAus] = useState(abgeschaltet)
  const daten = useLiveQuery(() => (aus ? undefined : gemerktes().catch(() => undefined)), [aus])
  const [erzwungen, setErzwungen] = useState<Anlass | null>(() => (wunschHolen() ? { art: 'einfuehrung' } : auftrittAus(location.search)))
  const [jetzt, setJetzt] = useState<{ anlass: Anlass; erste: boolean; merken: [string, unknown][] } | null>(null)
  // Gerade angekommen: gilt, bis sie etwas gesagt hat
  const [angekommen, setAngekommen] = useState(false)
  const fuhr = useRef(false)
  useEffect(() => {
    if (fuhr.current && !fahrt) setAngekommen(true)
    fuhr.current = fahrt
  }, [fahrt])

  const heute = lerntag(Date.now())
  const lage: Lage | null = daten ? { ...daten, linie, faellig, heute, angekommen, pause: daten.letzte ? Math.floor((Date.now() - daten.letzte) / 864e5) : 0, stau } : null
  const wer = useRef({ lage, erzwungen })
  useEffect(() => { wer.current = { lage, erzwungen } })
  const faelltAn = !aus && ruhig && !jetzt && !!(erzwungen ?? (lage && anlassWaehlen(lage, SPRUCH_ANZAHL, 0)))

  useEffect(() => {
    if (!faelltAn) return
    let uhr = 0
    let weg = false
    const kommen = () => {
      const { lage, erzwungen } = wer.current
      // Ein Blatt, ein Fenster, ein Formular: Dann wartet sie
      if (document.querySelector('.blatt, .dialog, .st-karte, .st-karte-grund') || document.hidden || gescrollt() > 40) return warten()
      const anlass = erzwungen ?? (lage && anlassWaehlen(lage, SPRUCH_ANZAHL))
      if (anlass) setJetzt({ anlass, erste: !erzwungen && !!lage?.neu, merken: erzwungen || !lage ? [] : merkzettel(anlass, lage) })
    }
    const warten = () => {
      window.clearTimeout(uhr)
      if (!weg) uhr = window.setTimeout(kommen, RUHE_MS)
    }
    const ab = nachIntro(warten)
    // Wer gerade tippt oder wischt, wird nicht gestört
    window.addEventListener('pointerdown', warten, true)
    return () => {
      weg = true
      ab()
      window.clearTimeout(uhr)
      window.removeEventListener('pointerdown', warten, true)
    }
  }, [faelltAn])

  /** Gemerkt wird, sobald sie wirklich da ist; die Einführung erst, wenn sie zu Ende ist oder übersprungen wurde */
  const merken = useCallback(() => {
    for (const [k, w] of jetzt?.merken ?? []) void setzeEinstellung(k, w).catch(() => {})
  }, [jetzt])
  const weg = useCallback((gesehen: boolean) => {
    if (!gesehen) setAus(true) // nicht zu laden: beim nächsten Mal wieder
    setJetzt(null)
    setErzwungen(null)
    setAngekommen(false)
  }, [])
  return { jetzt, merken, weg }
}
