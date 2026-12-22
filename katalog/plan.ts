// Die geplante Bibliothek (Phase 2 und 3). Reihenfolge: Altbauten, Ladenhäuser, Wohnhäuser, Provinz, Sonderbauten.
export interface Geplant {
  id: string
  name: string
  zonen: ('Stadt' | 'Vorort' | 'Provinz')[]
  /** woran man es sofort erkennt */
  merkmal: string
  fotos: string[]
}

const p = (id: string, name: string, zonen: string, merkmal: string, ...fotos: string[]): Geplant => ({
  id,
  name,
  zonen: zonen.split(' ') as Geplant['zonen'],
  merkmal,
  fotos: fotos.map((f) => `${f}.jpg`),
})

export const PLAN: Geplant[] = [
  p('bato-ziegel', 'Bahay na Bato aus Ziegel', 'Stadt Vorort', 'Phase 2. Ziegel unten mit hellen Bögen, auskragendes Holzgeschoss auf Konsolen, Capiz-Fenster paarweise, Ventanillas.', 'ynchausti-bahay-na-bato-ecke', 'ynchausti-bahay-na-bato-front', 'casa-mariquit-ecke', 'jaro-bahay-na-bato-ziegel'),
  p('artdeco-stufengiebel', 'Art-déco-Haus mit Stufengiebel', 'Stadt', 'Phase 2. Zweifarbig, Schriftfeld mit Name und Jahreszahl im Giebel, Pilaster, gewellte Brüstung, Relieffelder.', 'calle-real-villanueva-artdeco', 'calle-real-villanueva-giebel'),
  p('beton-sarisari', 'Beton-Ladenhaus mit Sari-Sari-Store', 'Stadt Vorort', 'Phase 2. Balkon mit Balustern und Pflanzen, Glaslamellen, Gitterfront mit Tütchen, Plane, Wassertank, Bewehrungsstäbe.', 'beton-ladenhaus-balkone', 'sari-sari-strasse'),
  p('bato-weiss', 'Weißes Bahay na Bato', 'Stadt Vorort', 'Lange, ruhige Front: weißer Sockel mit Gittern, dunkles Fensterband aus Capiz, tiefes Dach.', 'camina-balay-nga-bato', 'casa-mariquit-front'),
  p('baeckerei-altbau', 'Bäckerei im alten Holzhaus', 'Stadt Vorort', 'Senkrechte helle Bretter, doppelte Dachlinie, Bogentüren mit Sprossen, Schaukasten mit Pan de Sal.', 'el-ideal-silay', 'betterdays-ecke'),
  p('holzvilla', 'Holzvilla mit Balkonturm', 'Stadt Vorort', 'Balkone auf Säulen übereinander, Freitreppe, Gartenmauer mit Pfosten.', 'hofilena-silay', 'balay-remedios'),
  p('bogengiebel', 'Geschäftshaus mit Bogengiebel', 'Stadt', 'Jahreszahl im geschwungenen Giebel, gelbe Balkonkonsolen, gezackte Blechmarkisen, Vasen auf dem Dach.', 'calle-real-ledesma-gelb', 'calle-real-celso-ledesma'),
  p('arkadenhaus', 'Arkadenhaus', 'Stadt', 'Drei Stockwerke mit Bogengängen, Rückwand im Schatten, je Stockwerk eine andere Farbe.', 'calle-real-eusebio-villanueva-detail', 'calle-real-eusebio-villanueva', 'calle-real-ecke-loggia'),
  p('bank-saeulen', 'Kleine Bank mit Säulen', 'Stadt', 'Große Pilaster, Dreiecksgiebel, Glastür mit Wachmann-Pult, Geldautomat.', 'iloilo-acacia-lodge'),
  p('botika-eckhaus', 'Apotheke im hellen Eckhaus', 'Stadt', 'Abgerundete Ecke, Bogenfenster, Zinnenkranz, grünes Kreuz.', 'jaro-jalandoni', 'eckladenhaus-alt'),
  p('rohbau', 'Unfertiges Ladenhaus', 'Stadt Vorort', 'Unten Laden, oben roher Beton mit Bewehrungsstäben, Leiter, Schalbretter, Wäsche.', 'beton-ladenhaus-rohbau'),
  p('eisenwaren', 'Schmales Haus mit Eisenwaren', 'Stadt', 'Nur ein Fenster breit und hoch, Rolltor halb offen, Eimer und Besen vor der Tür, Kabelbündel.', 'iloilo-ladenhaeuser-kabel'),
  p('sechziger', 'Sechziger-Jahre-Haus mit Sonnenblenden', 'Stadt', 'Senkrechte Betonlamellen, dünnes Vordach, Ukay-Ukay mit Kleiderständern.', 'eckladenhaus-alt', 'iloilo-ladenhaeuser-kabel'),
  p('pfandhaus', 'Pfandhaus', 'Stadt', 'Vergitterter Schalter, auffälliges Schildband, kräftige Farbe, darüber Wohnung mit Käfiggittern.', 'calle-real-ledesma-gelb', 'beton-ladenhaus-balkone'),
  p('carinderia', 'Carinderia', 'Stadt Vorort', 'Offene Front mit Glasvitrine und Töpfen, Bänke, Plane auf Stangen, darüber Holzgeschoss.', 'betterdays-ecke', 'sari-sari-strasse'),
  p('reihenhaus', 'Zwei schmale Reihenhäuser', 'Stadt Vorort', 'Gleiche Hälften, die ihre Bewohner ganz verschieden umgebaut haben.', 'beton-ladenhaus-balkone'),
  p('hohlblock', 'Hohlblockhaus, halb verputzt', 'Vorort Provinz', 'Graue Blöcke neben türkisem Putz, Wellblech-Vordach, Vorhang in der Tür, Wäsche.', 'einfaches-wohnhaus-talisay'),
  p('bungalow', 'Bungalow mit Tor und Mauer', 'Vorort', 'Mauer mit Lochsteinen, geschweißtes Tor, Bougainvillea, Garage mit Tricycle.', 'casa-mariquit-front', 'sari-sari-strasse'),
  p('neubau', 'Stolzes neues Wohnhaus', 'Vorort', 'Säulen, breiter Balkon, verspiegelte Fenster, Steinverkleidung: gebaut mit Geld aus dem Ausland.', 'hofilena-silay'),
  p('sarisari-klein', 'Freistehender Sari-Sari-Store', 'Vorort Provinz', 'Großes Schild auf dem Dach, schräge Plane, Verkaufsgitter, viele Töpfe.', 'sari-sari-ana', 'sari-sari-dodong'),
  p('holzhaus', 'Altes Holzhaus auf Pfosten', 'Vorort Provinz', 'Graue Bretter, schiefes Vordach, geflicktes Wellblech, offener Platz darunter.', 'iloilo-altes-haus-beschaedigt', 'balay-remedios'),
  p('amakan', 'Flechtwandhaus', 'Provinz', 'Rautenmuster über Betonsockel, Glaslamellen, hängende Pflanzen, Steingarten.', 'amakan-haus-danao', 'amakan-muster'),
  p('nipa', 'Nipa-Hütte', 'Provinz', 'Zotteliges Dach in Lagen, Pfähle mit Gitterwerk, Bambusleiter, Klappfenster.', 'nipa-huette-plaridel', 'nipa-huette-paombong'),
  p('nipa-veranda', 'Bambushaus mit Veranda', 'Provinz', 'Offene Veranda, zwei Dächer, Hängematte; an der Küste auf hohen Pfählen.', 'pfahlhaus-camiguin'),
  p('kapelle', 'Kapelle', 'Vorort Provinz', 'Bogengiebel, Glocke im offenen Türmchen, blaue Fenster, Fiesta-Wimpel.', 'kapelle-tuguegarao'),
  p('schule', 'Gabaldon-Schule', 'Stadt Vorort Provinz', 'Langes Dach, Veranda mit Pfosten, hohe Capiz-Fenster, Fahnenmast.', 'gabaldon-schule'),
  p('barangay', 'Barangay-Halle', 'Vorort Provinz', 'Schmal und blau, Lüftungsrosette im Giebel, Balkon, Anschlagtafel, Bank mit Tanod.', 'barangay-sto-rosario', 'barangay-arsenal-aduana'),
  p('tankstelle', 'Tankstelle', 'Stadt Vorort', 'Flaches Dach auf Stützen, Zapfsäulen, Preistafel, kleiner Laden.', 'tankstelle'),
  p('markthalle', 'Markthalle', 'Stadt', 'Art-déco-Turm mit Stufen, Beton-Vordach, bunte Planen und Obststände.', 'iloilo-central-market', 'la-paz-market'),
  p('mall', 'Mall', 'Stadt', 'Gestaffelte Baukörper, Glasfront mit Spiegelung, Werbeflächen, Taxistand, Palmen.', 'la-paz-market'),
]
