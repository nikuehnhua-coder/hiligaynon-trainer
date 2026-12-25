# Nächster Auftrag: Logo, zweite Runde (von Nikolas, 2026-12-25)

## ENTSCHEIDUNG (2026-12-25), gilt vor allem anderen in dieser Datei
Er bleibt beim **bisherigen Logo**: dieselbe Sonne, dieselben Farben und Ringe. Nur die Sonne geht halb im Meer unter und das Meer rückt höher. Gezeichnet als `untergang` in `logo/varianten.ts`,
Bild zum Absegnen geschickt (`/logo/absegnen.html`). Feinschliff auf seinen Wunsch: Die Lichter im Wasser folgen genau den Wellenkanten (`glanz`), je ein Licht auf dem Kamm unter der Sonne. **Zweites Bild geschickt; sagt er „veröffentlichen“:** `GEWAEHLT = 'untergang'`, `node scripts/icons.mjs`, prüfen, veröffentlichen, iPhone-Anleitung geben (Ende von `FRAGEN.md`).
Danach gleich alle MD-Dateien aktualisieren, er will dann clearen. Intro, Ladebild und Lektionsende bleiben, wie sie sind. Runde 2 und 3 sind damit erledigt.

## Dritte Runde (2026-12-25), gilt vor allem, was weiter unten steht
Er hat die zweite Runde (1 bis 5) abgelehnt: „zu simpel und zu starr“. Das jetzige Icon ist ihm „ein bisschen zu verspielt und zu rundlich“. Gesucht ist der Mittelweg:
- **Sonne halb untergegangen** (steht fest), weniger rundlich und plump, etwas weniger Details als jetzt
- **Meer des jetzigen Icons „eigentlich perfekt“**, die leichte Spiegelung bleibt
- **Himmel ohne Ringe**, stattdessen ein weicher Übergang. Damit gilt „keine Verläufe“ von früher nicht mehr
Gezeichnet in `logo/runde3.ts`, Bogen `/logo/runde3-auswahl.html`: **A Schlanke Klingen** (Empfehlung), **B Glut** (einfarbig, Strahlen an der Scheibe), **C Nah an der Flagge** (breite Strahlenenden).
Als Bild geschickt, **er muss noch einen Buchstaben nennen**. Danach einbauen: `scripts/icons.mjs` nimmt bisher `logo/varianten.ts`, muss dann `runde3` nehmen (`klein` und `rand` gibt es schon).

# Zweite Runde (abgelehnt)

**Vier Fassungen gezeichnet und ihm am 2026-12-25 als Bilder geschickt (`logo/runde2.ts`), er muss noch eine Nummer nennen.** Frühere Empfehlung: 3.
1 Ruhig (gerade Linie, Streifen, Sonne einfarbig), 2 Dünung (zwei runde Wellen, zweifarbig), 3 Spiegelung (gerade Linie, Sonne als Streifen im Wasser, einfarbig), 4 Klingen im Wasser (große Sonne, zweifarbig).
5 Spiegelung groß (wie 3, Sonne füllt das Bild; am 2026-12-25 dazugekommen). **Neue Empfehlung: 5.** Am selben Tag noch einmal alle fünf neben dem jetzigen Icon geschickt (`/logo/runde2-auswahl.html`).
Nennt er eine: beim nächsten Zwischenstand einbauen, veröffentlichen, Anleitung fürs iPhone geben (Ende von `FRAGEN.md`). Bilder neu: `/logo/runde2-bild.html`.

**Maße der Flaggensonne** (Executive Order 23 von 1936, Bauzeichnung auf Wikimedia Commons): Scheibe 18, großer Strahl 10, kleine 8 Einheiten; Bündel 22,5° breit = kleiner Strahl 1, Lücke 1, großer 2,
Lücke 1, kleiner 1 Teile zu 3,75°; Kanten laufen auf die Mitte zu, Enden von zwei gekreuzten Quadraten gerade abgeschnitten; einfarbig.

## Was er gesagt hat (zu den vier Entwürfen auf `/logo/`)
- Er will eine **Mischung** aus den Entwürfen. Grundlage ist **Nummer 2 „Klingen“**: „sieht ganz gut aus“.
- **Sonnenstrahlen:** Bei Nummer 2 sehen sie nicht aus wie auf der philippinischen Flagge. „Das Design soll der philippinischen Flagge sehr nachempfunden sein von der Sonne.“
- **Meereszacken:** nochmal überarbeiten, „gefällt mir noch nicht so richtig“. Wie sie stattdessen aussehen sollen, hat er nicht gesagt.
- **Farben passen und bleiben:** Hintergrund rot, Sonne gelb, Meer blau in der App-Farbe (das Türkis aus Nummer 2).

Farbwerte von Nummer 2 (`logo/entwuerfe.ts`, `klingen`): Grund `#7b2632`, Sonne `#f5d06a` und `#d9962f`, Meer `#1b7a7f`, vorderes Meer `#0b3f45`.

## Weiter gültig aus der ersten Runde (`AUFTRAG-INTRO.md`, Abschnitt 2)
Einfach und flach, harte Kanten, wenige Farben. Kein Glanz, keine Verläufe, keine Ringe, kein Schriftzug, nichts, was nach KI-Bild aussieht. Auch in 32 und 16 Bildpunkten erkennbar.

## Checkliste
- [x] Zuerst die echte Flaggensonne nachschlagen (amtliche Bauzeichnung oder Flaggengesetz, nicht aus dem Gedächtnis): Zahl und Aufbau der Strahlenbündel, Breite des mittleren Strahls zu den
      seitlichen, Länge, Form der Spitzen, Abstand zur Scheibe. Dateien nur nach seinem OK herunterladen, Ansehen genügt.
- [x] Sonne danach zeichnen und neben die Flaggensonne legen: Man muss sie sofort wiedererkennen. Halb im Meer stehend wie bisher.
- [x] Meer neu: mehrere klar verschiedene Lösungen statt der Zacken von Nummer 2, alle im Türkis der App
- [x] Drei bis vier Fassungen, alle rot, gelb, türkis mit Flaggensonne. Unterschiede nur im Meer, im Ausschnitt und darin, ob die Sonne einfarbig ist (wie auf der Flagge) oder zweifarbig wie in Nummer 2
- [x] Auf die Prüfseite `/logo/`, die alten vier unter `?alle`: groß, klein, rund, einfarbig, neben dem alten Logo, auf dem Homescreen
- [x] **Als Bilder in den Chat schicken**, nicht nur den Link: `localhost` ging bei ihm nicht auf, weil der Dev-Server aus war
- [ ] Fragen, ob Intro, Ladebild und Lektionsende dieselbe Flaggensonne bekommen sollen. Sie haben jetzt die Klingen (`src/intro/sonnenform.ts`); davon hat er nichts gesagt, also nicht von selbst ändern
- [ ] Nach seiner Wahl: einbauen (`node scripts/icons.mjs`, siehe `AUFBAU.md`), prüfen, veröffentlichen
- [ ] Ihm erklären, wie er das neue Icon aufs iPhone bekommt, **ohne den Lernstand zu verlieren**: erst Abgleich und Sicherungsdatei, Anleitung am Ende von `FRAGEN.md`
