// Fertig gezeichnete Orte, die gerade auf keiner Linie liegen. Die App lädt diese Datei nicht; soll ein Ort zurück, wandern seine Einträge
// wieder in ort1–6.tsx, plaetze.tsx, wiesenszenen.tsx, fernsicht.tsx, wahrzeichen-namen.ts und orte.json.
// Pototan (Lichterfest, bis 25.12.2026 erster Halt von Nord-Iloilo): vorne 'tribuene', kette ['panay', 126], Name „Lichterfest“ / “Festival of Lights”,
// orte.json { zone: 'vorort', nr: 0, kueste: false, saat: 501 }
import { P } from '../farben'
import { Fl, HOLZ, LAMPE } from '../bauten/teile'
import type { Ortsbild } from './stationen'
import { BELAG, Medaillon } from './vorplaetze'
import { PototanLichter } from './wz5'
import { BATO, haus, land } from './zeile'

export const AUFGEHOBEN: Record<string, Ortsbild> = {
  Pototan: {
    wz: { links: -134, rechts: 122, bild: <PototanLichter /> }, dx: 36, platz: 'plaza', wimpel: true, feld: 'platz',
    links: [haus(58, 'blumen', ['loggia'], 'baluster', 'rose', 'gruen', 111, { name: 'Festival Gifts' }), BATO], rechts: [haus(62, 'garkueche', ['balkone'], 'terrasse', 'gelb', 'rot', 112, { name: 'Lights Cafe' }), land('palmen', 5)],
    vorplatz: {
      belag: { art: 'granit', f: BELAG.kuehl }, saat: 9,
      boden: <Medaillon x={-4} y={17} r={56} f={BELAG.rot} a={BELAG.ocker} n={16} />,
      bild: <>{[-72, -36, 36, 72].map((x, i) => <g key={x} transform={`translate(${x - 4} ${29 - (i % 3 ? 0 : 5)})`} data-fuss="Laternchen"><Fl d="M-4 0h8v-2h-8zM-0.600 -2h1.200v-6h-1.200z" f={HOLZ.schatten} /><Fl d="M0 -19l5 3.500l-1.500 7h-7l-1.500 -7z" f={[P.rot.licht, P.ocker.licht, P.petrol.licht][i % 3]} /><circle cx="0" cy="-12" r="2.200" fill={LAMPE} /></g>)}</>,
    },
    laternen: [{ art: 'kugel', x: -84 }], zebraBei: 164,
  },
}
