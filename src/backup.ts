import { db, type Einstellung, type Karte, type Wiederholung } from './db'

// Sicherungsdatei: enthält den kompletten Lernfortschritt. Beim Laden wird zusammengeführt,
// nicht überschrieben – pro Karte gewinnt die zuletzt geübte Version.

interface BackupDatei {
  app: 'hiligaynon-trainer'
  format: 1
  erstellt: string
  karten: Karte[]
  wiederholungen: Omit<Wiederholung, 'id'>[]
  einstellungen: Einstellung[]
}

const DATUMSFELDER = new Set(['dueAt', 'lastReviewAt', 'reviewTime'])

export async function backupDatei(): Promise<File> {
  const inhalt: BackupDatei = {
    app: 'hiligaynon-trainer',
    format: 1,
    erstellt: new Date().toISOString(),
    karten: await db.karten.toArray(),
    wiederholungen: (await db.wiederholungen.toArray()).map(({ id: _id, ...rest }) => rest),
    einstellungen: await db.einstellungen.toArray(),
  }
  const tag = new Date().toISOString().slice(0, 10)
  return new File([JSON.stringify(inhalt)], `hiligaynon-fortschritt-${tag}.json`, { type: 'application/json' })
}

/** Auf dem Handy über das Teilen-Menü (AirDrop, Dateien, iCloud Drive), am Computer als Download. */
export async function backupSpeichern(): Promise<'geteilt' | 'heruntergeladen' | 'abgebrochen'> {
  const datei = await backupDatei()
  const touch = window.matchMedia('(pointer: coarse)').matches
  if (touch && navigator.canShare?.({ files: [datei] })) {
    try {
      await navigator.share({ files: [datei], title: 'Hiligaynon-Fortschritt' })
      return 'geteilt'
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'abgebrochen'
    }
  }
  const url = URL.createObjectURL(datei)
  const a = document.createElement('a')
  a.href = url
  a.download = datei.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  return 'heruntergeladen'
}

const zeitVon = (k: Karte) => (k.fsrs.lastReviewAt ? new Date(k.fsrs.lastReviewAt).getTime() : 0)

export interface LadeErgebnis {
  kartenNeu: number
  kartenAktualisiert: number
  wiederholungenNeu: number
}

export async function backupLaden(datei: File): Promise<LadeErgebnis> {
  let inhalt: BackupDatei
  try {
    inhalt = JSON.parse(await datei.text(), (schluessel, wert) =>
      DATUMSFELDER.has(schluessel) && typeof wert === 'string' ? new Date(wert) : wert,
    )
  } catch {
    throw new Error('Die Datei ist keine gültige Sicherung.')
  }
  if (inhalt?.app !== 'hiligaynon-trainer' || !Array.isArray(inhalt.karten)) {
    throw new Error('Das ist keine Sicherung vom Hiligaynon-Trainer.')
  }

  const ergebnis: LadeErgebnis = { kartenNeu: 0, kartenAktualisiert: 0, wiederholungenNeu: 0 }
  await db.transaction('rw', db.karten, db.wiederholungen, db.einstellungen, async () => {
    for (const k of inhalt.karten) {
      const lokal = await db.karten.get(k.id)
      if (!lokal) {
        await db.karten.put(k)
        ergebnis.kartenNeu++
      } else if (zeitVon(k) > zeitVon(lokal)) {
        await db.karten.put({ ...k, erstelltAm: Math.min(k.erstelltAm, lokal.erstelltAm) })
        ergebnis.kartenAktualisiert++
      }
    }
    const vorhanden = new Set((await db.wiederholungen.toArray()).map((w) => `${w.karteId}|${w.zeit}`))
    for (const w of inhalt.wiederholungen ?? []) {
      if (!vorhanden.has(`${w.karteId}|${w.zeit}`)) {
        await db.wiederholungen.add(w)
        ergebnis.wiederholungenNeu++
      }
    }
    for (const e of inhalt.einstellungen ?? []) {
      if (!(await db.einstellungen.get(e.schluessel))) await db.einstellungen.put(e)
    }
  })
  return ergebnis
}
