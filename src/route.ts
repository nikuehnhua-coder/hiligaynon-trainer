// Die Jeepney-Route: Jede Stufe ist eine Linie durch eine Hiligaynon-Gegend, jede Einheit (ein Thema)
// eine Haltestelle mit echtem Ortsnamen. Kommen mehr Einheiten dazu als Orte da sind, heißen sie „Halt N“.
import { pfad, type Einheit } from './lernpfad'
import { tx } from './sprache'

export interface Linie {
  name: string
  nameEn?: string // nur wenn der Name übersetzt werden muss
  anreise?: { de: string; en: string } // Hinweis beim Umsteigen, z. B. Fähre
  orte: string[]
}

export const LINIEN: Record<number, Linie> = {
  1: {
    name: 'Iloilo City',
    orte: ['Jaro', 'Molo', 'La Paz', 'Mandurriao', 'Arevalo', 'Lapuz', 'City Proper'],
  },
  2: {
    name: 'Panay & Guimaras',
    orte: [
      'Pavia',
      'Santa Barbara',
      'Cabatuan',
      'Janiuay',
      'Passi',
      'Oton',
      'Tigbauan',
      'Guimbal',
      'Miag-ao',
      'San Joaquin',
      'Jordan',
      'Buenavista',
      'Nueva Valencia',
    ],
  },
  3: {
    name: 'Negros Occidental',
    anreise: { de: 'Mit der Fähre nach Bacolod', en: 'By ferry to Bacolod' },
    orte: [
      'Bacolod',
      'Talisay',
      'Silay',
      'Victorias',
      'Cadiz',
      'Sagay',
      'Bago',
      'La Carlota',
      'Himamaylan',
      'Kabankalan',
      'Sipalay',
      'San Carlos',
      'Escalante',
    ],
  },
  4: {
    name: 'Capiz',
    orte: ['Roxas City', 'Panay', 'Pontevedra', 'Pilar', 'Mambusao', 'Sigma', 'Dao', 'Dumarao', 'Tapaz'],
  },
  5: {
    name: 'Nord-Iloilo',
    nameEn: 'Northern Iloilo',
    anreise: { de: 'Mit dem Bus zurück nach Iloilo, dann nach Norden', en: 'By bus back to Iloilo, then north' },
    orte: [
      'Pototan',
      'Dingle',
      'Barotac Nuevo',
      'Dumangas',
      'Anilao',
      'Banate',
      'Barotac Viejo',
      'Ajuy',
      'Concepcion',
      'Sara',
      'San Dionisio',
      'Estancia',
      'Carles',
    ],
  },
  6: {
    name: 'Soccsksargen',
    anreise: { de: 'Mit dem Flieger nach Mindanao', en: 'By plane to Mindanao' },
    orte: ['Koronadal', 'General Santos', 'Tacurong', 'Isulan', 'Polomolok', 'Tupi', 'Banga', 'Surallah'],
  },
}

export function linieVon(stufe: number): Linie {
  const l = LINIEN[stufe]
  return l ? { ...l, name: tx(l.name, l.nameEn ?? l.name) } : { name: `Linie ${stufe}`, orte: [] }
}

const ortNamen = new Map<string, string>()
for (const stufe of new Set(pfad.map((e) => e.stufe))) {
  const orte = linieVon(stufe).orte
  pfad
    .filter((e) => e.stufe === stufe && !e.grammatik)
    .forEach((e, i) => ortNamen.set(e.id, orte[i] ?? `Halt ${i + 1}`))
}

/** Ortsname des Halts; Grammatik-Halte sind die „Eskwelahan“ (Schule) an der Strecke. */
export const ortVon = (e: Einheit) => (e.grammatik ? 'Eskwelahan' : (ortNamen.get(e.id) ?? e.titel))

/** Alle Einheiten einer Stufe, in Fahrtrichtung. */
export const halteDerLinie = (stufe: number) => pfad.filter((e) => e.stufe === stufe)

/** Nur die Vokabelhalte einer Stufe (für Stempelheft und Einstufungstest). */
export const vokabelHalte = (stufe: number) => halteDerLinie(stufe).filter((e) => !e.grammatik)
