import { tx } from './sprache'
import { lerntag } from './lerntag'
import {
  db,
  wiederholungId,
  type Einstellung,
  type Karte,
  type LektionsEintrag,
  type Wiederholung,
} from './db'

// Sicherungsdatei: enthält den kompletten Lernfortschritt. Beim Laden wird zusammengeführt,
// nicht überschrieben – pro Karte gewinnt die zuletzt geübte Version.

interface BackupDatei {
  app: 'hiligaynon-trainer'
  format: 1
  erstellt: string
  karten: Karte[]
  wiederholungen: Omit<Wiederholung, 'id'>[]
  einstellungen: Einstellung[]
  lektionen?: LektionsEintrag[] // ab App-Version mit Lernpfad
}

const DATUMSFELDER = new Set(['dueAt', 'lastReviewAt', 'reviewTime'])

export async function backupDatei(): Promise<File> {
  const inhalt: BackupDatei = {
    app: 'hiligaynon-trainer',
    format: 1,
    erstellt: new Date().toISOString(),
    karten: await db.karten.toArray(),
    wiederholungen: (await db.lernlog.toArray()).map(({ id: _id, ...rest }) => rest),
    einstellungen: await db.einstellungen.toArray(),
    lektionen: await db.lektionslog.toArray(),
  }
  const tag = lerntag(Date.now())
  return new File([JSON.stringify(inhalt)], `hiligaynon-fortschritt-${tag}.json`, {
    type: 'application/json',
  })
}

/** `antippen`: Das Vorbereiten hat zu lange gedauert, der Browser verlangt für das Teilen-Menü einen neuen Tipp */
type SpeicherErgebnis = 'geteilt' | 'heruntergeladen' | 'abgebrochen' | 'antippen'

export const backupSpeichern = async () => teilenOderLaden([await backupDatei()], 'Hiligaynon-Fortschritt')

/** Auf dem Handy über das Teilen-Menü (AirDrop, Dateien, iCloud Drive), am Computer als Download. */
export async function teilenOderLaden(dateien: File[], titel: string, nochmalTippen = false): Promise<SpeicherErgebnis> {
  const touch = window.matchMedia('(pointer: coarse)').matches
  if (touch && navigator.canShare?.({ files: dateien })) {
    try {
      await navigator.share({ files: dateien, title: titel })
      return 'geteilt'
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'abgebrochen'
      if (nochmalTippen && (e as Error).name === 'NotAllowedError') return 'antippen'
    }
  }
  for (const datei of dateien) {
    const url = URL.createObjectURL(datei)
    const a = document.createElement('a')
    a.href = url
    a.download = datei.name
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
    // Mehrere Downloads im selben Augenblick verschluckt der Browser
    if (datei !== dateien.at(-1)) await new Promise((r) => setTimeout(r, 400))
  }
  return 'heruntergeladen'
}

// Felder, die der Abgleich selbst verwaltet (Besitzer, Bereich) – beim Laden nicht übernehmen.
function ohneSyncFelder<T extends object>(o: T): T {
  const { realmId: _r, owner: _o, ...rest } = o as T & { realmId?: string; owner?: string }
  return rest as T
}

const zeitVon = (k: Karte) => (k.fsrs.lastReviewAt ? new Date(k.fsrs.lastReviewAt).getTime() : 0)

export interface LadeErgebnis {
  kartenNeu: number
  kartenAktualisiert: number
  wiederholungenNeu: number
  lektionenNeu: number
}

export async function backupLaden(datei: File): Promise<LadeErgebnis> {
  let inhalt: BackupDatei
  try {
    inhalt = JSON.parse(await datei.text(), (schluessel, wert) =>
      DATUMSFELDER.has(schluessel) && typeof wert === 'string' ? new Date(wert) : wert,
    )
  } catch {
    throw new Error(tx('Die Datei ist keine gültige Sicherung.', 'This file is not a valid backup.'))
  }
  if (inhalt?.app !== 'hiligaynon-trainer' || !Array.isArray(inhalt.karten)) {
    throw new Error(
      tx('Das ist keine Sicherung vom Hiligaynon-Trainer.', 'This is not a Hiligaynon Trainer backup.'),
    )
  }

  const ergebnis: LadeErgebnis = { kartenNeu: 0, kartenAktualisiert: 0, wiederholungenNeu: 0, lektionenNeu: 0 }
  await db.transaction('rw', [db.karten, db.lernlog, db.einstellungen, db.lektionslog], async () => {
    for (const roh of inhalt.karten) {
      if (!roh?.id || !roh.wortId || !roh.fsrs || typeof roh.faellig !== 'number') continue // beschädigt
      const k = ohneSyncFelder(roh)
      const lokal = await db.karten.get(k.id)
      if (!lokal) {
        await db.karten.put(k)
        ergebnis.kartenNeu++
      } else if (zeitVon(k) > zeitVon(lokal)) {
        await db.karten.put({ ...k, erstelltAm: Math.min(k.erstelltAm, lokal.erstelltAm) })
        ergebnis.kartenAktualisiert++
      }
    }
    const vorhanden = new Set((await db.lernlog.toArray()).map((w) => `${w.karteId}|${w.zeit}`))
    for (const roh of inhalt.wiederholungen ?? []) {
      if (!roh?.karteId || typeof roh.zeit !== 'number') continue
      const w = ohneSyncFelder(roh)
      if (!vorhanden.has(`${w.karteId}|${w.zeit}`)) {
        await db.lernlog.put({ ...w, id: wiederholungId(w.karteId, w.zeit) })
        ergebnis.wiederholungenNeu++
      }
    }
    for (const roh of inhalt.lektionen ?? []) {
      if (!roh?.id || typeof roh.zeit !== 'number') continue
      const l = ohneSyncFelder(roh)
      if (await db.lektionslog.get(l.id)) continue
      await db.lektionslog.put(l)
      ergebnis.lektionenNeu++
    }
    for (const e of inhalt.einstellungen ?? []) {
      const lokal = await db.einstellungen.get(e.schluessel)
      if (!lokal) await db.einstellungen.put(ohneSyncFelder(e))
      // Stempel aus beiden Ständen behalten
      else if (e.schluessel === 'stempel' && Array.isArray(e.wert) && Array.isArray(lokal.wert))
        await db.einstellungen.put({ schluessel: 'stempel', wert: [...new Set([...lokal.wert, ...e.wert])] })
    }
  })
  return ergebnis
}
