# Stil-Leitfaden für die Gebäude

Gilt für alle neuen Gebäude und später für die Wahrzeichen. Grundlage: die Kurzgesagt-Szenenbilder von Nikolas und die
Fotos in `referenzen/fotos/` (Quellen: `referenzen/QUELLEN.md`). Fotos sind Vorlage für Formen, Details und Materialien;
nichts wird abgepaust oder 1:1 nachgebaut, keine echten Marken, Personen oder Schriftzüge.

## 1. Warum es bisher nach Paint aussieht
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
- Jedes Gebäude ist eine eigene Datei in `src/strasse/bauten/`, gemeinsame Bauteile (Fenster, Gitter, Baluster, Dachbelag)
  liegen daneben. Bauteile dürfen sich wiederholen, Kompositionen nicht.
- Muster immer als **ein** zusammengefasster Pfad, nicht als hundert Einzelteile. Richtwert: höchstens 250 Elemente je Gebäude.
- Vor dem Einbau (Phase 4) werden Gebäude einmal vorgezeichnet und zwischengespeichert, damit die Fahrt flüssig bleibt.

## 13. Prüfliste je Gebäude
- [ ] Silhouette unverwechselbar, auch neben den Nachbarn
- [ ] Jeder Vorsprung wirft einen Schatten nach links unten
- [ ] Fünf Tonstufen sichtbar, Ecken dunkler, Oberkanten hell
- [ ] Mindestens drei verschiedene Fensterzustände
- [ ] Ein Drittel der Fläche ruhig
- [ ] In iPhone-Größe erkennbar, nichts flimmert, Schrift lesbar oder weggelassen
- [ ] Graustufen-Test bestanden
- [ ] Keine echte Marke, kein erfundenes Hiligaynon
