// Die Jeepney-Linien. Niveau (Stufe) und Linie sind zweierlei: Ein Niveau kann aus mehreren Linien bestehen, die nacheinander gefahren
// werden. Jede Linie nimmt sich so viele Vokabelhalte ihres Niveaus, wie sie Orte hat; die letzte Linie eines Niveaus nimmt den Rest.
// Kommen mehr Halte dazu als Orte da sind, heißen sie „Halt N“. Ohne Abhängigkeiten, damit auch Tests und Skripte das benutzen können.
// Kennungen von Halten, Lektionen und Wörtern beginnen mit dem Niveau, nie mit der Linie: Daran hängt der Lernstand.

export interface Linie {
  stufe: number // Niveau, zu dem die Linie gehört
  name: string
  nameEn?: string // nur wenn der Name übersetzt werden muss
  schild?: string // kürzer für das Schild am Jeepney, wie auf echten Schildern
  anreise?: { de: string; en: string } // Hinweis beim Umsteigen, z. B. Fähre
  reise?: 'boot' | 'faehre' | 'flugzeug' // was dabei zu hören ist
  orte: string[]
}

export const LINIEN: Record<number, Linie> = {
  1: {
    stufe: 1,
    name: 'Iloilo City',
    orte: ['Jaro', 'Molo', 'La Paz', 'Mandurriao', 'Arevalo', 'Lapuz', 'City Proper'],
  },
  2: {
    stufe: 2,
    name: 'Rund um Iloilo',
    nameEn: 'Around Iloilo',
    orte: ['Pavia', 'Santa Barbara', 'Cabatuan', 'Janiuay', 'Oton', 'Tigbauan', 'Guimbal', 'Miag-ao', 'San Joaquin'],
  },
  3: {
    stufe: 2,
    name: 'Guimaras',
    anreise: { de: 'Mit dem Boot nach Guimaras', en: 'By boat to Guimaras' },
    reise: 'boot',
    orte: ['Jordan', 'Buenavista', 'San Lorenzo', 'Sibunag', 'Nueva Valencia'],
  },
  4: {
    stufe: 3,
    name: 'Negros Occidental',
    schild: 'Negros Occ.',
    anreise: { de: 'Mit der Fähre nach Bacolod', en: 'By ferry to Bacolod' },
    reise: 'faehre',
    orte: ['Bacolod', 'Talisay', 'Silay', 'Victorias', 'Cadiz', 'Sagay', 'Escalante', 'San Carlos', 'Bago', 'La Carlota', 'Himamaylan', 'Kabankalan', 'Sipalay'],
  },
  5: {
    stufe: 4,
    name: 'Capiz',
    orte: ['Roxas City', 'Pan-ay', 'Pontevedra', 'Pilar', 'Dao', 'Sigma', 'Mambusao', 'Tapaz', 'Dumarao'],
  },
  6: {
    stufe: 5,
    name: 'Nord-Iloilo',
    nameEn: 'Northern Iloilo',
    anreise: { de: 'Von Dumarao über die Grenze nach Passi', en: 'From Dumarao across the border to Passi' },
    orte: ['Passi', 'Dingle', 'Barotac Nuevo', 'Dumangas', 'Anilao', 'Banate', 'Barotac Viejo', 'Ajuy', 'Concepcion', 'Sara', 'San Dionisio', 'Estancia', 'Carles'],
  },
  7: {
    stufe: 6,
    name: 'Soccsksargen',
    anreise: { de: 'Mit dem Flieger nach Mindanao', en: 'By plane to Mindanao' },
    reise: 'flugzeug',
    orte: ['Koronadal', 'General Santos', 'Tacurong', 'Isulan', 'Polomolok', 'Tupi', 'Banga', 'Surallah'],
  },
}

/** Nummern der Linien eines Niveaus in Fahrtreihenfolge; ein Niveau ohne Eintrag bekommt eine eigene Linie hinter allen anderen */
export function linienDerStufe(stufe: number): number[] {
  const l = Object.keys(LINIEN).map(Number).filter((n) => LINIEN[n].stufe === stufe).sort((a, b) => a - b)
  return l.length ? l : [Math.max(...Object.keys(LINIEN).map(Number)) + stufe]
}

/** Liniennummer je Halt. `halte` ist der ganze Pfad in Lernreihenfolge; ein Grammatik-Halt fährt auf der Linie des Halts davor. */
export function linienVerteilen(halte: { stufe: number; grammatik?: unknown }[]): number[] {
  const gezaehlt = new Map<number, number>()
  return halte.map((h) => {
    const linien = linienDerStufe(h.stufe)
    const n = (gezaehlt.get(h.stufe) ?? 0) + (h.grammatik ? 0 : 1)
    gezaehlt.set(h.stufe, n)
    let bis = 0
    for (const l of linien) if (Math.max(1, n) <= (bis += LINIEN[l]?.orte.length ?? 0)) return l
    return linien[linien.length - 1]
  })
}
