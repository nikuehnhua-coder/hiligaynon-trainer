# Stil-Leitfaden für die Straßen-Szene

Gilt für alles in `src/strasse/neu/`: Gebäude und Wahrzeichen (1–13), Natur, Wasser, Felder, Übergänge und Licht (14–19). Grundlage: die Kurzgesagt-Szenenbilder von Nikolas und die
Fotos in `referenzen/fotos/` (Quellen: `referenzen/QUELLEN.md`). Fotos sind Vorlage für Formen, Details und Materialien;
nichts wird abgepaust oder 1:1 nachgebaut, keine echten Marken, Personen oder Schriftzüge.

## 1. Warum die alte Szene nach Paint aussah (diese Fehler nicht wiederholen)
1. **Ein Bauplan für alles:** gleiche Kästen, gleiches Fensterraster, nur Farbe und Laden wechseln.
2. **Aufgeblähte Formen:** Die Szene legt um jede Form automatisch 1 Einheit Rand in derselben Farbe (`weich`). Eine Leiste
   von 1 Einheit wird dadurch doppelt so dick, Ecken werden rund und schwammig.
3. **Kaum Schatten:** Balkone, Dächer und Schilder werfen keinen; Fenster sind aufgeklebte Rechtecke.
4. **Zufällige Teile:** Klimaanlagen liegen über Fenstern, Leute sitzen vor dem Schild.
5. **Schmale Seitenwand rechts** (falsche Perspektive), die jedes Haus gleich aussehen lässt.

## 2. Was die Illustrations-Referenzen gut machen
- Keine Konturlinien. Formen trennen sich nur durch Ton und Farbe.
- Jeder Gegenstand hat **3–4 klar getrennte Tonstufen** mit scharfer Kante. Die Schattenkante läuft nicht parallel zum
  Umriss, sondern hat Stufen und Kerben.
- Auf der Sonnenseite liegt ein **schmaler Lichtsaum**, der an- und abschwillt.
- Schatten wechseln den Farbton (Orange → Rot → Weinrot), werden nie grau oder schwarz.
- **Große ruhige Flächen**, darin wenige Gruppen kleiner Formen. Nichts ist gleichmäßig verteilt.
- Der Umriss allein verrät schon, was es ist.

## 3. Formensprache
- **Umriss zuerst:** Jedes Gebäude muss als einfarbige Silhouette erkennbar sein (Giebel, Dachüberstand, Turm, Tank, Anbau).
- Reine Vorderansicht, keine schräge Seitenwand. Tiefe entsteht durch Vorsprünge und deren Schatten.
- Gerade, klare Kanten; Rundungen nur dort, wo das Bauteil rund ist. Neue Gebäude laufen **nicht** durch `weich`.
- Leichte Unregelmäßigkeit nur bei Holz, Nipa, Planen, Wellblech und Pflanzen, nicht bei Stein und Putz.
- Fenster und Achsen folgen der Architektur (Mitte betont, Randachsen anders), nie einem Raster „so viele wie passen“.

## 4. Maße
1 Einheit ist auf dem iPhone etwa 1 Bildpunkt (3 echte Pixel), auf dem Desktop bis 1,7.
| | Einheiten |
|---|---|
| Mensch / Tür | 23 / 29 |
| Erdgeschoss / Obergeschoss | 38–44 / 31–36 |
| Breite | Hütte 50–65, Wohnhaus 60–85, Ladenhaus 55–80, Altbau 90–130, Sonderbau bis 210 |
| kleinste Form / dünnste Linie | 0,8 / 0,6 |
| kleinste Schrift | 6 (sonst Symbol) |

Das Wahrzeichen bleibt das größte Gebäude der Szene; normale Häuser enden deutlich darunter (höchstens ca. 125 mit Dachaufbau).

## 5. Licht und Schatten
Die Sonne steht **oben rechts**. Schatten fallen nach **links unten**.

Fünf Stufen je Farbe, alle aus `farben.ts`:
| Stufe | Wo |
|---|---|
| Kantenlicht | Oberkanten von Gesimsen, Brüstungen, Dachfirst, rechte Kanten; 0,8–1,2 breit |
| Licht | Flächen, die zur Sonne zeigen; linke Laibung der Fenster |
| Grund | die Wand |
| Schatten | Schlagschatten auf der Wand, linke Seiten, Unterseiten |
| Tief | Ecken unter Überständen, Fugen, rechte Laibung, Innenräume |

- **Schlagschatten:** Ein Teil, das um t vorsteht, wirft einen Schatten von t × 0,9 nach unten und t × 0,5 nach links.
  Richtwerte für t: Fensterbank 2, Gesims 3, Vordach 8–12, Balkon 9, auskragendes Geschoss 6, Dachüberstand 6–10.
- Direkt unter dem Überstand liegt ein schmaler Streifen „Tief“, darunter erst „Schatten“. So entstehen dunkle Ecken.
- Schatten sind der dunklere, sattere Ton der Fläche, auf die sie fallen. Kein Schwarz, kein Verlauf, kein Weichzeichnen.
- Schatten bricht an Vorsprüngen: Auf einem Pilaster sitzt er höher als auf der Wand daneben. Das macht am meisten Plastizität.
- Am Boden: schmaler dunkler Fuß direkt an der Wand, damit das Haus steht und nicht schwebt.

## 6. Materialien: andeuten, nicht ausmalen
Höchstens **ein Viertel** der Fläche trägt Struktur, in Gruppen an Kanten, unter Fenstern und am Sockel.
| Material | Darstellung |
|---|---|
| Putz | glatt; einzelne hellere Ausbesserung, abgeplatzte Ecke zeigt Ziegel oder Block |
| Quaderputz | waagrechte Fugen im Erdgeschoss, Keilsteine über Bögen |
| Ziegel | Gruppen von 3–7 Steinen in zwei Tönen, dichter an Ecken und Laibungen |
| Hohlblock | große Steine mit Fugen, einzelne dunkler, Mörtel quillt an wenigen Stellen |
| Holz | Bretterfugen, 1 von 5 Brettern anderer Ton, wenige Astlöcher |
| Wellblech | Rippen als Hell-Dunkel-Paare, gezackte Traufe, Rostfahnen von Schrauben, ein Flicken |
| Capiz | kleines Sprossenraster, warmweiße Scheiben in 3 Tönen, einzelne fehlen oder leuchten |
| Amakan (Flechtwand) | Rautenmuster in zwei Bambustönen zwischen Holzleisten |
| Nipa | 4–6 überlappende Lagen mit ausgefranster Unterkante, First mit Bambusstangen |
| Schmiedeeisen | dünne Linien mit wiederholtem Motiv (Kreis, Volute, Raute), am Rand kräftiger |

## 7. Fenster und Türen
Aufbau von außen nach innen: Fassung → Laibung (links Licht, rechts Tief) → Schatten der Oberkante auf dem Glas → Rahmen und
Sprossen → Glas mit einer schrägen Spiegelung → dahinter eine Andeutung (Vorhang, Pflanze, Lampe, dunkler Raum).
- Pro Gebäude mindestens drei Zustände: zu, halb offen, Vorhang, Gitter, Klimaanlage, Licht an.
- Klimaanlage sitzt **im** Fenster oder auf einer Konsole darunter, mit Tropfspur, nie über einer Scheibe.
- Typisch hier: Glaslamellen (Jalousie), Gitter mit Muster, Capiz-Schiebefenster, Ventanillas.

## 8. Details mit Rangfolge
1. **Ein Hauptmerkmal** (z. B. Giebel mit Jahreszahl), das man auch auf dem iPhone sofort sieht.
2. **Zwei bis drei Nebenmerkmale** (Balkon mit Pflanzen, Plane, Schild).
3. **Kleinteile** nur in ein bis zwei Gruppen (Auslage, Kabel, Töpfe).
Mindestens ein Drittel der Fassade bleibt ruhig. Personen und Bänke verdecken nie Schild, Tür oder Auslage.

## 9. Aus den Fotos übernommen
- **Calle Real:** Stufengiebel mit Schriftfeld und Relief; Pilaster mit hellen Einlagen; Bogengiebel mit Jahreszahl; Vasen
  auf der Brüstung; gelbe Balkonkonsolen mit weißen Balustern; kleine Blechmarkisen mit gezacktem Rand; Arkaden mit
  Keilsteinen; Rückwand der Loggia im Schatten.
- **Bahay na Bato:** Ziegel oder weißer Stein unten, helle Segmentbögen mit Schlussstein, ausgebauchte Gitter; Konsolen unter dem
  auskragenden Holzgeschoss; Capiz-Fenster paarweise; Ventanillas darunter; sichtbare Sparren; zweite schmale Dachlinie über den Fenstern.
- **Ladenhäuser:** tiefes Beton-Vordach, Fensterbänder, unterschiedlich hohe Nachbarn, Kabelbündel, Trafo am Mast.
- **Sari-Sari:** großes Schild auf dem Dach, schräge Plane auf Stangen, Gitter mit hängenden Tütchen, Bank, viele Töpfe.
- **Barangay-Posten:** schmal, kräftig blau, runde Lüftungsrosette im Giebel, kleiner Balkon mit Balustern, handgemalte Schrift.
- **Einfache Häuser:** Hohlblock neben Flechtwand, Vorhang als Tür, Wäsche quer davor, Flicken aus Blech, Pflanzen in Eimern.
- **Hütten:** weit überstehendes, zotteliges Dach; Gitterwerk zwischen den Pfählen; schräge Bambusleiter; offene Veranda.

## 10. Farben
Nur die acht Familien und neutralen Töne aus `farben.ts`. Je Gebäude: eine Wandfarbe, eine Akzentfarbe, ein heller Zierton, dazu das
Material. Nachbarn wechseln zwischen warm, kühl und ruhig; Rot bleibt Akzent. Altbauten dürfen zwei Wandfarben haben (je Stockwerk).
**Graustufen-Test:** Das Haus muss sich auch ohne Farbe vom Himmel, von der hinteren Reihe und vom Jeepney abheben (Schalter im Katalog).

## 11. Gebrauchsspuren
Bleiben, werden aber gezielt gesetzt statt zufällig verteilt: Wasserfahnen unter Bänken und Gesimsen, Moos am Sockel, Rost an
Schrauben und Gittern, abgeplatzter Putz an Ecken, verblasste Farbe auf der Sonnenseite. Nie über Glas, Türen oder Schilder. Jedes
Gebäude bekommt eine gepflegte und eine gealterte Fassung.

## 12. Technik
- Gebäude liegen in `src/strasse/neu/` (Häuser, Läden, Wahrzeichen je Linie), gemeinsame Bauteile (Fenster, Gitter, Baluster,
  Dachbelag) in `src/strasse/bauten/teile.tsx` und `neu/bauteile-wz.tsx`. Bauteile dürfen sich wiederholen, Kompositionen nicht.
- Muster immer als **ein** zusammengefasster Pfad, nicht als hundert Einzelteile. Richtwert: höchstens 250 Elemente je Gebäude.
- **Bewegtes und Unbewegtes immer getrennt zeichnen** (Regel von Nikolas, 2026-12-26): Was sich bewegt, liegt in einer eigenen Gruppe und nie mitten in einem unbewegten Teil, sodass sich ein fertiger Halt später
  ohne die bewegten Teile in ein Bild umwandeln lässt. Gilt für alles Neue; Bestehendes dafür nicht umbauen.
- Endlose Bewegungen laufen über den Puls (`AUFBAU.md`), bewegt wird nur `transform` und `opacity`. Ob die Grenzen halten, sagt `node tests/ablauf/alle.mjs grenzen`: Reißt eine, die Ursache suchen, nicht die Zahl erhöhen.
- Vor und nach größeren Änderungen `tests/szene/tempo.mjs` laufen lassen. Wird die Fahrt zäh: vorzeichnen und zwischenspeichern.

## 13. Prüfliste je Gebäude
- [ ] Silhouette unverwechselbar, auch neben den Nachbarn
- [ ] Jeder Vorsprung wirft einen Schatten nach links unten
- [ ] Fünf Tonstufen sichtbar, Ecken dunkler, Oberkanten hell
- [ ] Mindestens drei verschiedene Fensterzustände
- [ ] Ein Drittel der Fläche ruhig
- [ ] In iPhone-Größe erkennbar, nichts flimmert, Schrift lesbar oder weggelassen
- [ ] Graustufen-Test bestanden
- [ ] Keine echte Marke, kein erfundenes Hiligaynon

## 14. Fels
- Immer aus `fels.tsx`: `Felsblock` von hinten nach vorn stapeln, nie ein einzelnes Dreieck oder „Zelt“.
- Jeder Block hat Oberseite (hell), Vorderseite mit Schichtabsätzen und Spalten, rechts Licht, links Schatten.
- Trocken `FELS_TROCKEN`, am Wasser `FELS_NASS` (dunkler, kühler). Moos liegt oben und hängt über die Kante.
- Bewuchs braucht Halt: Farne aus Spalten, Büsche auf Absätzen, Bäume mit `Wurzeln` auf einer Oberseite.
- Der Fuß steckt in Erde und Gebüsch (Böschung), er endet nie glatt auf der Wiese.

## 15. Wasser
- Fallendes Wasser: mehrere `Wasserstrang`-Läufe je Stufe, dazwischen Fels, unten `Gischt`.
  Bewegte Strähnen (`Stroemung`) kommen als `wz.bewegt` in eine eigene kleine Ebene.
- Becken und Teiche haben Tiefe: heller Rand, dunkle Mitte, Spiegelstriche. Alles Wasser fließt irgendwohin (Bach,
  Durchlass, Fluss), nie eine Pfütze ohne Ufer.
- Wer im Wasser steht: `ImWasser` (unter der Wasserlinie abgeschnitten, Schaumring), nie auf weißen Plättchen.
- Meer: eine Wasserkante je Strand (`wellen.tsx`), keine einzelnen Wellenbilder. Pfähle bekommen `Pfahlschaum`,
  Boote kommen in `Schwimmend` (Abschnitt 27).
- Seichtes Wasser, Riffe und Netze liegen als Form im Wasser (Farbstufen), nie als durchsichtiges Oval darauf.
- Watt und Schlick: `Watt` (`flusslauf.tsx`). Nebel über Wasserfällen: `wz-magaso.tsx` (weicher Verlauf, Klasse `nebelt`).
- Wasser hinter der Straße gibt es nur in Ajuy, Concepcion und an der Mangrove School (`weite.tsx`), immer flach nach Abschnitt 34.
- Ein Bach zum Meer schlängelt sich und bekommt zum Ufer hin dessen Farbe. Als gerades, breiter werdendes Band sieht er aus wie eine Rutsche.

## 16. Felder und Vordergrund
- Reis, Zuckerrohr, Wiesen: Reihen bis unter den Bildrand, die vordersten laufen unten hinaus. Am Boden Erde, Ansätze,
  trockene Blätter, Schatten. Kein einfarbiger Streifen am unteren Rand.
- Arbeit im Feld vorn: `szene` an der Station wählt eine Szene aus `feldszenen.tsx`. Jede Szene nur einmal pro Linie.
- Gestrandetes und Pflanzen am Strand kommen aus `strandfunde.tsx` (zwölf Plätze in fester Folge, kein Nachbar gleich, dazwischen freier Sand).
- Felder in der Häuserzeile: **nie Terrassen, Stufen oder gestapelte Ovale auf einem Hügel.** Sie liegen flach auf Straßenhöhe und gehen in die
  Tiefe (Vorbild: `reisebene.tsx` in Pavia; kleine Fassung `flur` in `land.tsx`): Dämme quer, nach hinten immer enger, Längsdämme laufen auf
  einen Punkt weit hinten zu. Einzelne Felder spiegeln Himmel, andere sind grün oder reif. Hinten Palmen und Büsche, die Seiten weich.
- Eine Hütte im Feld steht klein am hinteren Rand, die Stelzen mit Schatten am Boden, und ein Dammweg führt von der Straße bis zur Leiter.
- Dinge stehen in Gruppen mit Grund (Holzplatz, Rastplatz), nicht aufgereiht. Hohe Dinge nie vor Zebrastreifen,
  Haltestelle oder Jeepney.

## 17. Übergänge und Wege
- Kein Belag endet mit gerader Kante oder Oval: Umrisse aus `kontur`, Mischzone aus Büscheln, Körnung, Steinen.
- Gras zu Strand über mindestens 200 Einheiten: dichtes Gras, Büschel, Dünengras, trockener, feuchter Sand, Wasser.
- Wege kommen irgendwo an: Tür, Ufer, Treppe, Brücke. Sonst Vorplatz `gras` (ohne Pfad) und eigener Weg.
- Wege am Hang: `Trampelpfad`. Kaimauer zu Wiese: `Steilufer` (Buchten, Steine, Schilf), nie eine Schräge.
- Brücken, Gleise, Förderbänder und Seile enden nie in der Luft: Damm, Gebüsch, Luke oder Anker.
- Weg am Wahrzeichen und sein Stück bis zur Straße: gleiche Breite und Farbe, ohne Versatz (`weg` an der Station).
- Plätze, Sportplätze und Beete enden an den Seiten versetzt, nie an einer geraden Linie.
- An Hafenecken bleibt der Vordergrund frei (`RandZelle` in `SzeneNeu.tsx`): Der Übergang muss ohne Verdeckung gut aussehen.

## 18. Licht nach Uhrzeit
- Alles bekommt denselben Filter `--bild`: Häuser, Verkehr, Jeepney, Haltestelle. Nur die Tafel mit dem Ortsnamen bleibt
  etwas heller. Licht entsteht durch Lampen (`LAMPE` als Farbe leuchtet nachts von selbst), nicht durch Aufhellen.
- Nachts andere Szenen: `NurTag` / `NurNacht` und `spaet`. Niemand badet, pflügt oder wäscht nachts.
- Morgens und abends lange Schatten nach links vorn (`LangeSchatten`). Abendorte färben auch Strand und Meer.
- Nachts trägt niemand Körbe oder Schirme, keine Kinder auf dem Schulhof, keine Feldarbeit (steckt schon in `Mensch` und `Kind`).
- Ladenräume (`INNEN_W`, größere Flächen) bekommen nachts von selbst einen Verlauf: oben hell, unten dunkler.
- Jede Nachtszene hat eine sichtbare Lichtquelle: Laterne, Lichterkette, Feuer oder Lampe am Boot.
- Offene Hallen: Innenfläche in `<g data-dunkel="">`, dazu einzelne Lampen. Sonst leuchtet nachts die ganze Wand.
- Wer hinter Theke oder Fensterbrett steht, ist eine Halbfigur (`halb` an `Mensch` und `Kind`).

## 19. Horizont
- Jede Linie hat ihre Landschaft (`ferne.tsx`): 1 flache Küste, 2 schroffe Ketten, 3 (Guimaras) niedrige Inselhügel, 4 Vulkanrücken, 5 runde Kuppen,
  6 lange Grate. Auf Guimaras zeigt die Seite zu Iloilo die ferne Stadt, die Seite zu Negros klein den Kanlaon (Abschnitt 26). Nebel nur als breite, ungleichmäßige Bänder, die dünn auslaufen.

## 20. Wege (`wege.tsx`)
- Ein Weg ist **ein Stück** von der Tür, Treppe oder dem Tor bis zum Straßenrand. Nie ein Pfad plus angesetztes Trapez.
- Er beginnt mittig vor dem Eingang, wird nach hinten schmaler und läuft an der Straße breit in den Erdstreifen aus. Mit Gehweg:
  abgesenkter Bordstein oder Rampe (`einfahrt`).
- Keine durchgehende Randlinie: Grasbüschel wachsen hinein, Erde wird nach außen dünner, kahle Stellen liegen daneben. Mitte heller,
  dazu Trittmulden, Steinchen, Laub, selten Pfütze oder Reifenspur.
- Die Art passt zum Ort: Beton mit Rissen, Erde zwischen Beeten, alter Steinweg, Platten, Trampelpfad, Sandweg mit Muscheln oder Steinen.
- Immer ohne Jeepney prüfen, er verdeckt den Weg.

## 21. Vorplätze (`vorplaetze.tsx`, `plaetze.tsx`)
- Jeder Stadtplatz hat eigenes Pflaster und **ein eigenes Thema** (Brunnen, Schulhof, Farbspuren, Marktstände, Sternkarte …), höchstens drei Arten Möbel.
- Laterne, Kübel und Zebrastreifen sitzen an jeder Station anders; mehrere Laternentypen. Der Platz reicht immer bis an die Straße.
- Gras wächst nur in Fugen und am Rand, unregelmäßig, nie in Reihen.

## 22. Vordergrund auf Wiesen (`wiesenszenen.tsx`)
- **Eine zusammenhängende Szene je Station**, verbunden durch Weg, Zaun, Beet oder Schatten, dazwischen Ruhe. Nichts einzeln verstreuen.
- Jede Szene höchstens einmal je Linie. Wer weiter vorn steht, wird später gezeichnet. Wege enden am Straßenrand oder an der Szene.
- Bäume und Buden stehen neben dem Zebrastreifen, nicht davor. Nichts Wichtiges tiefer als y ≈ 32 (Bildrand).
- Decken liegen flach auf dem Boden, Leute sitzen darauf.
- Kein Zaun ohne Zweck: Ein Zaun fasst Tiere, Beet oder Garten ein und endet in einem Strauch (`Gartenstueck`). Ein Blumenbogen steht über
  einem Weg, ein Steg hat eine Planke zum Strand, eine Brücke auf beiden Seiten einen Pfad.
- Szenen mit eigenem Weg nie vor Reisfeld oder Teich, Kieswege nie auf Pflaster (dort `platzkonzert`, `marktallee`).
- Wo Land und Wasser aufeinandertreffen, steht am Bildrand nichts (`RandZelle`), sonst liegt Treibholz auf der Wiese.
- Am Bildrand (`rand.tsx`): viele Formen, zwischen zwei Motiven immer eine Pause. Rohrkolben und Schilf nur an Fluss und Teich, am Meer
  Fels, Treibholz, Mangroven, Nipa.

## 23. Brandung (`wellen.tsx`)
- Schaum ist eine weiche Fläche, die mit der Welle ausläuft, mit wenigen Löchern und Inseln. Keine Ringe, keine Kringel.
- Weiter draußen nur Wellenkämme: gebogener Rücken mit heller Oberkante und Schatten darunter, keine losen Striche.
- Strandmotive brauchen Platz: Bucht verbreitern (`bucht`), nichts liegt quer durch ein Spielfeld.
- **Abstand zum Wasser**: Menschen, Feuer, Stände, Liegen und Boote an Land stehen immer über der höchsten Welle. Die Landkante am Strand liegt bei `STRAND` (15), keine Welle läuft höher als
  `HOECHSTENS` (9). An Land heißt also Fuß bei y ≤ 3 (gezogene Boote y ≤ -8, ihr Ausleger reicht tiefer), im Wasser heißt y ≥ 22. Dazwischen steht nichts außer Watvögeln.
  Stege beginnen auf trockenem Sand. Prüfen: `node tests/szene/strand.mjs`. Was zu Recht nass wird (Leute auf dem Steg), bekommt `data-nass`.

## 24. Wolken (`wolken.tsx`)
- Umriss aus überlappenden Ballen, am Gipfel groß, an den Enden klein. **Kein Ballen hängt frei**, weder seitlich noch obenauf.
- Unterseite flacher, aber wellig und leicht schattiert; nie mit einer Linie abschneiden.
- Fünf Töne (`--wolke-0` bis `--wolke-4`) aus der Uhrzeit, Licht oben rechts, Schatten unten links und in den Falten. Fetzen sind flach.
- Nachts liegen die Töne enger beieinander, sonst sehen die Ballen aus wie Seifenblasen. Dünne Wolken nie auf Höhe von Sonne und Mond.
- Ballen, die sich nicht berühren, in einem Pfad zusammenfassen (`schichten`), sonst hat der Himmel Tausende Teile. Wolken nur in den Abschnitten
  zeichnen, in die sie ragen (`drin`); wer eine breitere Form baut, muss den Rand dort mitziehen.
- Vorn groß, über den Bergen klein und blass. Nachbarn haben verschiedene Formen (`FOLGE` je Linie). Der Himmel zieht schneller als früher,
  damit unterwegs neue Wolken kommen. Jede Wolke bleibt ganz unter dem oberen Bildrand.

## 25. Angestrahlte Wahrzeichen
- Kirchen und wichtige Gebäude sind nachts von unten warm beleuchtet (`Anstrahlung` in `SzeneNeu.tsx`), Stärke je Station in `strahler`.
  Natur, Felder und Hütten bleiben im Mondlicht (`OHNE_STRAHLER` in `stationen.tsx`), Brücken nur schwach.
- Das Licht läuft nach außen weich aus und wirft einen warmen Schein auf Platz und Treppe. Nie eine Kante mitten durch einen Baum.
- Flaggen immer mit `Fahne` oder `Flagge` aus `provinz.tsx` (weißes Dreieck, Sonne), nie selbst zeichnen.
- Kräne, Leuchttürme und Masten im Menschenmaß: Tür und Fenster zeigen die Größe. Passt es nicht, lieber weglassen.

## 26. Bergketten und Kanlaon (`ferne.tsx`, `fernsicht.tsx`)
- **Ketten** (`ferne.tsx`): die ruhige Fassung, die Nikolas zurückhaben wollte. Klare einzelne Gipfel, in Capiz weiche Kuppen, am Tag grün und dunstig, nie graublau, Licht rechts.
  Nachts dunkles Blaugrün (`--bild-fern`). Iloilo City hat keine Berge. Keine monumentale zweite Kette dahinter (gebaut und verworfen).
- **Kanlaon nur auf Negros**, dazu klein bei San Lorenzo und Sibunag, wo man hinüberschaut. Auf Panay nie, auch nicht klein. Welcher Ort was sieht, steht in `AUSBLICK` (`fernsicht.tsx`).
- Form: lange, flach auslaufende Hänge wie beim Fuji, bewaldet, nur ganz oben kahl. Größe, Lage und Blickwinkel wechseln von Ort zu Ort.
- Der Gipfel braucht freien Himmel: Platz je Ort für Handy und Desktop in `K(…)`, Wolken weichen aus. Prüfen: `node tests/szene/gipfel.mjs`.
- Rauchfahne: zwei fertige Bilder, die sich in rund einer halben Minute verschieben. Bei „Bewegung reduzieren“ steht sie.

## 27. Boote (`boote.tsx`)
- Jedes Boot im Wasser steckt in `Schwimmend` mit passender Art: `klein` (Bangka) hebt und neigt sich deutlich und schnell, `kutter`, `mittel`, `gross` immer
  langsamer und weniger. Jedes hat seinen eigenen Takt, zwei Boote im Bild gehen nie gleich.
- Der Rumpf taucht ein: Die Wasserlinie wandert, unregelmäßiger Schaum und Ringe liegen am Rumpf, die Spiegelung bewegt sich mit.
- Alles an Bord geht mit: Leute, Netze, Fahnen und nachts die Lampen.
- Vertäut: `Leine` mit demselben Takt, das Ende am Poller steht still. **Nur wer fährt, bekommt `fahrt`** (`Kielwasser`): weicher Schaum am Heck, der in Flecken zerfällt, dazu zwei flache Wellenrücken.
  Nie gerade weiße Striche, auch nicht unter Auslegern: Schaum ist immer eine unregelmäßige Fläche.
- Schwimmende Käfige und Stege haben kaum Höhe (Rahmen etwa 5 Einheiten), darin sieht man Wasser. Dunkel gefüllt und höher wirken sie wie gekippte Tafeln.
- Boote an Land: `trocken`, sie bewegen sich nicht. Zwischen zwei Booten so viel Platz, dass sie sich auch geneigt nicht berühren.
- Prüfen als Bildfolge: `node tests/szene/boote.mjs ziel.png 2:9 4:0 --zeit=21`. Während der Fahrt pausiert die Bewegung, damit nichts springt.

## 28. Sonne: Icon, Intro und Ladebild (`src/intro/sonnenform.ts`)
- Eine Form für alles: Scheibe mit acht Bündeln zu je drei Strahlen, Maße in `MASS`. Intro, Ladebild und Lektionsende nie einzeln nachzeichnen.
- **Klingen statt Schläuche**: gerade Kanten, spitze Enden, ein Knick im Strahl, 3–4 flache Tonstufen Gold (`TOENE`), Licht von oben rechts. Kein Glanzfleck, kein weicher Verlauf,
  kein stumpfer Fuß. Auf der Scheibe nur eine Schattensichel, sonst wirkt sie wie eine Kugel.
- Das Icon behält die weiche Form (`src/intro/alt/`), von Nikolas so gewählt; Intro und Ladebild haben die Klingen. Es muss bei 32 Punkten noch als Sonne lesbar sein: keine Schrift. Unter der Wasserlinie ist die Sonne abgeschnitten,
  auch die waagrechten Strahlen, sonst sehen ihre Reste aus wie Sandbänke. Lichter im Wasser folgen der Wellenkante und liegen auf Kämmen; in einem Wellental wirken sie wie ein Lächeln.
- Intro: Klingen fliegen von außen herein, vorn riesig und angeschnitten, durch Perspektive kleiner bis zum Kern. Nichts entsteht im Bild. Kein flacher Kreis aus Strichen, kein Konfetti.
- Strahlen öffnen sich überall wie ein Fächer: oben zuerst, dann nach beiden Seiten.
- Farbwechsel im Intro nie mit harter Kante: Petrol → Ocker → Weinrot aus der Scheibe heraus, am Ende Rot → Orange → Himmel der Uhrzeit.
- Übergang: Die Sonne landet genau auf Sonne oder Mond der Szene (`gestirn` in `himmel.tsx`), Farbe samt Dunst der Tageszeit. Sie steht immer ganz im Bild, auch mittags am Handy.
- **Ladebild** (`laden.tsx`): darf nie wie die Szene aussehen. Einfarbig dunkles Türkis, dieselbe Sonne, ein Strahlenbündel je geschafftem Ladeschritt, immer etwas in Bewegung.
  Nie zwei verschiedene Ladebilder nacheinander: Nach dem Intro zeigt dessen stehende Sonne den Fortschritt.

## 29. Stau (`src/strasse/stau/`)
- Fahrzeuge aus der festen Palette, höchstens so auffällig wie der Island Queen; andere Jeepneys ohne seine Farben und kleiner als er.
- **Andere Jeepneys** (`jeeps.tsx`): acht Wagen mit eigenem Namen, eigener Haube, Bemalung und Dachlast. Autos, Vans, Laster und Busse (`wagen.tsx`) haben Radkästen, Fensterrahmen, Spiegel,
  Lichtkante, Staub und Leute; gemeinsame Teile in `wagenteile.tsx`. Die Tricycles gefallen Nikolas, nicht umzeichnen.
- Jede Rolle erzählt sich in **einer** großen Geste, die auch bei schneller Kamera lesbar ist (Wäscheleine, Hahn am Steuer, Brautpaar). Kleines nur als Zugabe.
- **Eng und unordentlich, je länger, desto mehr:** kurzer Stau ordentlich mit Handbreit Abstand, ab vier Tagen höchstens etwa 5 % leerer Asphalt. Überlappen darf nur, wer mindestens 3 Einheiten versetzt steht;
  wer weiter vorn steht (`dy` größer), verdeckt. Vorderer Rand: Motorräder halb auf dem Gehweg; zwischen den Spuren: Motorräder und Tricycles; auf der Gegenspur höchstens zwei festsitzende Überholer.
- Füllfahrzeuge (`fueller.tsx`) sind unauffällig: Beulen, Dachgepäck, nie Schrift oder eigene Geschichte. Zwei gleichfarbige Autos stehen nie beieinander.
- Echte Lücken nur mit Grund (Verkäufer). Vor Wartehäuschen nur Niedriges. Zebrastreifen erst ab mittlerem Stau zugestellt, dann zwängen sich Fußgänger durch; der vor dem Jeepney bleibt frei.
- Wirklich laufen dürfen wenige: Verkäufer, ein Schimpfender, zwei Kinder. Alle anderen wechseln nur zwischen zwei Haltungen, sonst findet das Auge keine Ruhe.
- Neben dem Jeepney höchstens zwei Motorräder, unterhalb der Fenster; Name, Fahrgäste und Startknopf bleiben frei.
- Ärger muss ohne Gesicht erkennbar sein: erhobene Faust, Hupstriche (rot auf weiß), rote Blase. Blasen lassen Tafel, Wahrzeichen und Namen des Jeepneys frei.

## 30. Schiffe: was sie glaubwürdig macht
Vor dem Zeichnen aus Fotos aufgeschrieben (`referenzen/QUELLEN.md`, „Schiffe und Häfen“). Jedes Schiff braucht mindestens fünf dieser Merkmale, und kein Rumpf wird zweimal benutzt.
| Typ | Merkmale |
|---|---|
| Containerschiff (PANAY STAR, Lapuz) | sehr lange, niedrige Bordwand (Länge zu Höhe etwa 20:1); weißer Aufbau hinten mit Decks und Außentreppen, Brücke mit Nocken; eine Bucht dahinter; Containerstapel ungleich hoch in Buchten mit Laschbrücken; Wulst und Ausfall am Bug, Back mit Ankerwinde; rotes Unterwasserschiff mit Bewuchskante; Tiefgangsmarken, Anker mit Rostfahne |
| Autofähre mit Bugklappe (STRAIT RUNNER, Dumangas) | offenes Fahrzeugdeck vorn, hochgeklappte Bugrampe mit Seilen und Rahmen; dahinter zwei Decks mit großen gerundeten Öffnungen statt Fenstern; Steuerhaus oben mittig; flacher kantiger Rumpf mit Scheuerleiste; Leute und Rettungsinseln oben |
| Schnelle Personenfähre (ILOILO EXPRESS, City Proper) | flacher Katamaran, zwei spitze Rümpfe mit dunklem Tunnel dazwischen; durchgehendes schwarzes Fensterband; schräge Brückenfenster; Rettungsinseln als weiße Tonnen auf dem Dach; farbiger Rumpf, weißer Aufbau; Reling nur am Bug |
| Größeres Passagierschiff (SAN CARLOS STAR, San Carlos) | hoher geschlossener weißer Rumpf mit Farbstreifen; mehrere Decks mit Bullaugen und Fensterreihen; Rettungsboote in Davits; dicker schräger Schornstein hinten; Brücke ganz vorn mit Nock; Heckklappe |
| Basnig (NIGHT STAR, Estancia) | schlanker hoher Holzrumpf mit steil hochgezogenem Bug; sehr weite Ausleger aus Bambus, mit Drähten an zwei bis vier Masten abgespannt; Lampenreihen mit Schirmen; Netz unter dem Boot; kleines Deckshaus hinten; bunte Streifen |
| Fischkutter aus Stahl (LUCKY CATCH) | hoher Bug mit starkem Sprung, tiefes Arbeitsdeck; Steuerhaus vorn oder hinten; Ladebaum, Netzrolle, Kisten; dunkler, rostiger Rumpf; Reifen als Fender; Taue, Bojen, Wäsche |
| Schlepper mit Zuckerkahn (Bacolod) | kurzer bulliger Rumpf, dicke Gummiwulst rundum, Reifenreihe; hohes Steuerhaus, Schornsteinpaar, Schlepphaken; langes flaches Kastenschiff ohne Antrieb mit Lukendeckeln, Säcken unter Plane, schrägen Enden |
| Pumpboot und Ausflugsboot | schmaler Holzrumpf mit bunten Streifen, Plane auf Stangen, Ausleger mit gebogenen Armen, Rettungsring am Mast, Bänke mit Fahrgästen |

**Zeichenregeln für Schiffe** (Bauteile in `schiffsteile.tsx`, nie einen Rumpf kopieren)
- Bordwand gerundet: helle Zone oben rechts, Schattenkante links und unter der Scheuerleiste, darunter Wasserpass, rotes Unterwasserschiff und ein dünner, unregelmäßiger Bewuchssaum.
- Lange ruhige Flächen, Details in Gruppen (Heck, Mitte, Bug). Rost nur als dünne Läufer unter Anker, Speigatten und Klüsen, nie als Zacken. Schrift hat freien Platz: keine Reifen, Ausleger oder Läufer darüber.
- Leinen enden sichtbar an einem Poller, Masten und Schornsteine stehen auf Deck oder Sockel, Leute auf einem Deck mit Reling. Türen sind so hoch wie die Leute daneben.
- Bootsleute sind etwas kleiner als Leute am Kai (Faktor 0,6 bis 0,8), nebeneinander aber gleich groß.
- Bugrampen brauchen Breite, Riffelstreifen und eine Warnkante, sonst liest man sie als Leiter. Ein zweiter Rumpf braucht eigenen Wasserpass und Schaum, sonst schwebt er.
- Nichts ragt am Jeepney (waagrecht -53 bis +107) über die Kaikante hinaus: Aufbau und Kräne stehen seitlich. Das Containerschiff liegt still, kleine Schiffe wippen.
- Nachts: Fenster gruppenweise hell, Positionslichter, Arbeitslampen, Streifen im Wasser. Lampen des Basnig sind am Tag aus Glas und leuchten nur nachts.

## 31. Hafenbauten (`hafenbauten.tsx`, `hafenbauten2.tsx`)
- Jeder Hafen hat eine eigene Silhouette: Lapuz Rundbogenhalle, Silo und Kran; Dumangas ansteigende Halle mit Spurportal; Cadiz Sägezahndach und Eisfabrik; San Carlos Uhrenpfeiler und Flügeldach;
  Escalante offener Giebel mit Schiffsrumpf; Estancia gestuftes Walmdach mit dem großen Fisch. Türme höchstens einmal je Linie in derselben Form.
- **Tiefe innen** immer mit `Tiefe` (Rückwand, Seitenwände, Boden mit Fluchtlinien, Deckenträger) und dann in Schichten: hintere Stände und kleine Leute, Lampen in zwei Größen, vordere Tische, zuletzt Stützen und Schild.
- Materialien mischen: Wellblech (ausgebesserte Platten), Beton (Kratzer, freiliegende Ziegel), Stahlgitter, alter Anstrich mit farbigem Sockel. Dach muss an Wand oder Träger anschließen, kein Himmel dazwischen.
- Eine Arbeitsszene, die den Zweck zeigt (Fischwannen, Eisblöcke, Kiel auf Pallen, Fahrkartenschalter), und ein passendes Fahrzeug oder eine Karre. Schilder liegen vor den Stützen; Kleinschrift wird zu Balken.

## 32. Schulen und Zweckbauten (`schulen-*.tsx`, `zucker.tsx`, `leuchttuerme.tsx`)
- Erst das echte Vorbild (`referenzen/QUELLEN.md`), dann zeichnen. Jede Schule zeigt ihren Zweck ohne Schild: Labor und Teleskop, Beete und Gewächshaus, Anker und Rettungsboot, Masken, Noten und Gitarren.
- Aus zwei bis drei verschieden hohen Baukörpern zusammensetzen, nie eine symmetrische Front mit Schild in der Mitte. Ein Teil tritt vor und wirft Schatten auf den nächsten. Schlagschatten nur so hoch und breit wie die Wand
  dahinter, sonst liegt er auf dem Himmel (`Balken`: `links`/`rechts` angeben).
- Innen immer etwas los: Tafel, Lehrkraft, Kinder als Halbfiguren hinter der Brüstung, mittags anders als morgens, abends und nachts. Fensterpfosten nie vor die Tafelschrift.
- Tür genau in einem Bogen oder zwischen zwei Säulen, nie hinter einer Säule. Der Weg endet an der Treppe.
- **Höhe:** Nichts Wichtiges höher als etwa y = -212 (samt Hügel). Darüber liegen als Homescreen-App Uhrleiste und schwarze Insel. Türme deshalb immer dort ansehen.
- **Ortstafel:** verdeckt links einen Teil des Gebäudes, bei zwei Zeilen Text mehr. Namensschild deshalb in die rechte Hälfte des linken Baukörpers oder weiter nach rechts.
- Laternen, Fahnen und Bänke vor dem Gebäude auf freie Stellen: nicht vor Treppen, Tischen, Köpfen oder gleichfarbigen Dingen (blaue Fahne vor blauem Tank).
- Industrie wirkt groß durch kleine Leute, Rohre, Leitern und Rost in Läufern, nicht durch größere Teile. Dampf an zwei bis drei Stellen, Förderbänder enden in einem Gebäude.
- Leuchttürme der Region: schlanke weiße Betonsäule mit Solarlampe neben altem Wärterhaus (Gigantes), rostiger Eisenturm neben überwachsener Ruine (Guisi). Keine rot-weißen Nordsee-Türme als Wahrzeichen.

## 33. Wahrzeichen nach Vorbild (`wz-roxas.tsx`, `wz-magaso.tsx`, `wz-dao.tsx`, `wz-sigma.tsx`, `wz-mambusao.tsx`, `wz-pilar.tsx`, `wz-bago.tsx`, `wz-himamaylan.tsx`)
- **Erst die Merkmale, dann die Zeichnung:** zwei, drei Dinge, an denen man den Ort erkennt (`referenzen/QUELLEN.md`). Sie liegen oberhalb von y ≈ -25, weil der Jeepney darunter alles verdeckt. Höhlenboden und
  Plaza sind deshalb angehoben, mit Treppe oder ansteigender Fläche.
- **Mauern altern gleich:** `verwitterung.ts` hat `putzflecken` (Flecken), `zungen` (Regenspuren unter Gesimsen), `belag` (dunkler Saum auf Kanten), `rundbogen`, `stichbogen`, `ring`. Farbe dafür ist ein dunkles Grau mit etwas
  Grün oder Braun, Deckkraft 0.2 bis 0.6.
- **Nachbarn unterscheiden sich im Aufbau, nicht nur in der Farbe:** Dao Baum links und niedrige Steinkirche rechts, Sigma Platz vorn und Kirche klein dahinter, Mambusao breite Front in der Mitte.
- **Berg oder Fels:** keine geraden Streifen und keine einzelnen Punkte. Wenige breite Rücken, gewundene Schluchten, Baumkronen als kleine Bögen, Fels als zusammenhängende Wand.
- **Baumwurzeln** laufen nach unten dünn aus, sonst wirken sie wie Rohre. Ein Baum auf einem Bauwerk bleibt kleiner als das Bauwerk.
- Am Ende einmal ohne Jeepney ansehen (`ohne: ['jeep']` in `foto.mjs`): So sieht man, ob Wege ankommen.

## 34. Flache Flächen liegen flach (Grundregel von Nikolas, 2026-12-25)
Wasser, Teiche und Beete hinter der Straße waren früher gezeichnet, als sähe man sie steil von oben. Dann klettern sie das Bild hoch und wirken wie ein aufgestelltes Bild.
- Flächen hinter der Straße sind **flache, waagerechte Streifen**. Sie steigen im Bild kaum an und bleiben deutlich unter den Dächern der Nachbarhäuser.
- Nach hinten wird alles schnell schmaler, kleiner, blasser und enger beieinander. Es gibt einen einzigen, geraden Horizont.
- Eine Fläche endet nie mit einem Rand wie ein Bilderrahmen: Sie läuft seitlich hinter Häusern, Bäumen oder Schilf weiter oder geht weich über (Sand in Zungen mit Gras, nie als glatter Keil).
- **Hügel und Felsen stehen nie einzeln auf der Wiese.** Ihre Füße laufen breit aus und verbinden sich mit dem Hinterland (`hang` an der Station).
- Was im Wasser oder auf dem Boden steht, hat dort seine Füße, mit Schatten oder Spiegelung.
- Gebaut in `weite.tsx` (`flach` an der Station), Vorlagen: `nehrung.tsx` (Ajuy, Concepcion), `mangroven.tsx`, `guimaras.tsx`. Pavia mit dem Reisfeld bleibt, wie es ist.
- Prüffrage: Liegt hier Wasser oder Boden schief, schwebt oder wirkt wie ein aufgestelltes Bild?

## 35. Mangroven, Treibholz, Glocke
- Mangroven: deckende Krone aus Ballen (kein Loch, durch das Sand scheint), darunter einzelne, klar lesbare Stelzwurzeln in Bögen. Gruppen ungleich groß und ungleich verteilt.
- Treibholz: heller, schlanker Stamm mit Wurzelteller und Ästen. Dunkel und rund wird es zum Wal.
- Die Glocke von Pan-ay (`glocke-panay.tsx`) ist der Star des Orts: breiter als hoch, von unten gesehen, Ringe und Rand wölben sich nach oben, Klöppel, Patina. Nachts leuchtet der Raum dahinter, nicht die Glocke.

## 36. Die Schaffnerin (`src/schaffnerin/`)
- **Wer sie ist:** Anfang 20, aus Iloilo, kassiert im ISLAND QUEEN. Herzlich, schlagfertig, ein bisschen frech; nie belehrend, nie ein Vorwurf. Mit Respekt gezeichnet: normale Körpermaße, keine Karikatur, kein Akzent im Text.
- **Immer gleich:** weinrote Kappe mit Stern, hoher Pferdeschwanz, petrolfarbenes Shirt mit gelb-weinroten Kanten wie der Jeepney, weißes Handtuch über der Schulter, Bauchtasche in Ocker, Scheine zwischen den Fingern.
- Flach wie alles andere, Licht von rechts oben, Schattenkante links. Umrisse kommen aus Flächen, nie aus Linien. Das Gesicht trägt den Ausdruck: Brauen, Augen und Mund wechseln je Haltung.
- **Fester Platz** (Wunsch von Nikolas, 2026-12-28): In der Einführung steht sie vom ersten bis zum letzten Schritt auf den Pixel genau an derselben Stelle, links über der unteren Leiste. Nur Text, Haltung und Ausschnitt wechseln.
  Die Blase wächst nur nach oben. Reicht der Platz nicht, wird sie kleiner, nie verschoben. Kurze Sprüche kommen immer am unteren Rand der Straße.
- **Bewegung:** Haltungen gehen weich ineinander über, sie schaut und zeigt dorthin, worum es geht. Eigenheiten (Scheine auffächern, nachzählen, Kappe, Blick zum Jeepney) selten, immer nur eine, nie zweimal dieselbe. Nach dem Reden hört sie zu.
  Bei „weniger Bewegung“ steht sie still. Ist sie weg, läuft nichts weiter.
- Während der Einführung sind auch die beiden Safari-Leisten dunkel: oben über den Seitenhintergrund (`randAbdunkeln`), unten über einen 4 Pixel hohen Streifen (`.sch-boden`).
- **Arme:** Ober- und Unterarm sind zwei Stücke mit runden Enden und treffen sich in einem runden Ellbogen, der Unterarm liegt vor dem Ärmel. So reißt in keiner Beugung etwas auf.
- **Kleine Dinge, mehr nicht:** Namensschild, Armband, Stift an der Kappe. Scheine sind Pesos, längs gefaltet, in der Hand gehalten. Münzen schauen aus der Tasche.
- Bei kurzen Sprüchen lehnt sie im Fenster des Jeepneys. Ein feiner heller Rand trennt sie vom Hintergrund, auch nachts.
- **Nur einmal da:** Steht sie groß vorn, fehlt sie klein am Heck.
- **Verdeckt nie den Hauptknopf** und steht nie zusammen mit einem Fenster, dem Stempel, der Sonne oder der Kamerafahrt.
- Höchstens zwei kurze Sätze je Blase, deutsch und englisch. Hiligaynon nur als Satz aus den Daten, zu Orten nur Belegtes (`data/QUELLEN.md`).
- Neue Haltungen auf `…/?schaffnerin` groß **und** klein ansehen: Der Ausdruck muss auf Handygröße lesbar sein.
- **Mund** (sein Wunsch): schmal, zwei Lippen, die in den Winkeln spitz zulaufen, keine Striche an den Mundwinkeln (sah wie Schmutz aus). Beim Reden bewegt sich nur der Unterkiefer, der Mund wandert nicht nach oben.
- **Körper** (sein Wunsch): zierlich und weiblich, nicht sexualisiert: Der Oberkörper ist schmaler als der Kopf, dünne Arme, leichte Taille, nichts betont. Ein breiter Brustkorb wirkte auf ihn „brutal“. Breite: `ZIERLICH` in `figur.tsx`, `SCHMAL` in `puppe.ts`.
