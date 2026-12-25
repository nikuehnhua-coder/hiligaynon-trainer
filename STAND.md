# Stand und nächste Schritte

Stand: 2026-12-25. Regeln stehen in `CLAUDE.md`, der Aufbau in `AUFBAU.md`, abgeschlossene Runden in `STAND-ARCHIV.md`.

## Aufträge vom 2026-12-25: alle fünf fertig und live
Lernen und Wiederholen, `AUFTRAG.md` (Bedienung), `AUFTRAG-STAU.md`, `AUFTRAG-INTRO.md`, `AUFTRAG-SCHIFFE.md`.

**Danach am selben Tag:**
- `AUFTRAG-LOGO.md`: vier Fassungen mit der echten Flaggensonne sind gezeichnet und ihm geschickt (abgelehnt; dritte Runde A, B, C geschickt, Empfehlung A, er muss noch wählen). **Wartet auf seine Nummer**, dann beim nächsten Zwischenstand einbauen.
- `AUFTRAG-LINIEN.md`: **fertig und live.** Abschnitt „Neue Linien“.
- `AUFTRAG-SCHULEN.md`: **fertig und live** (alle drei Schritte). Abschnitt „Schulen und Zweckbauten“.
- Später, eigener Auftrag von ihm: neun Wahrzeichen tauschen (`FRAGEN.md` 9). Diese neun bis dahin nicht anfassen.

## Schulen und Zweckbauten (2026-12-25)
- **Live:** alle 21 Schulen neu nach echten Vorbildern, dazu Mandurriao, Victorias (Zuckerfabrik), Passi (Umladestation), Barotac Nuevo (weißer Hengst, Tribüne), Carles und Nueva Valencia (Leuchttürme von
  Gigantes und Guisi). Vulkangipfel in Lapuz am Desktop frei. Lange Titel sind am Handy etwas kleiner, damit der Startknopf auch in Safari frei bleibt. Regeln: `STIL.md` 32. Entscheidungen: `FRAGEN.md` 24.
- Geprüft: Bilder Handy und Desktop, Tag und Nacht; zehn Halte mit 17 Tagen Stau; Tempo gebremst alt gegen neu gleichwertig; Update ohne Verlust; alle Abläufe (einzelne nur unter Last rot, allein grün); Simulator in Safari
  und vom Homescreen. Ein Prüfer nannte bei allen Schulen Land und Art richtig, kannte aber die Projektnotizen und las die Schilder; seine deutlichen Funde sind behoben. **Nicht geprüft:** echtes iPhone.
- Fotos: 50 von 50 erlaubten geladen (18 MB). Für weitere braucht es ein neues OK. Was noch nicht gefällt: `MAENGEL.md`.

## Neue Linien (2026-12-25)
- **Live:** sechs Linien statt fünf (Übersicht: `AUFBAU.md`), Guimaras eigene Linie, „Zuhause“ in zwei Halten, neue Orte San Lorenzo und Sibunag, Passi statt Pototan, neue Reihenfolge in Negros und Capiz.
  Entscheidungen: `FRAGEN.md` 23.
- Geprüft: Update von der vorigen Live-Fassung mit sieben Lernständen (0, 5, 21 Tage Pause, mitten in Körper und Zuhause, Bacolod, Capiz): Karten, Antworten, Lektionen, Stempel, Serie und XP gleich, Jeepney am
  selben Thema; altes und neues Gerät im Wechsel; Stau gleich lang; jede Kennung der Prüfseite gehört noch zum selben Eintrag. Alle Halte als Bild, Tempo wie vorher, Simulator in Safari und vom Homescreen mit
  einer ganzen Lektion. **Nicht geprüft:** echtes iPhone, echter Abgleich mit seinem Konto.
- Sicherung der alten Fassung: git-Tag `vor-linien-umbau`.

## Schiffe und Häfen (Auftrag 5)
- **Live:** langes Containerschiff in Lapuz, acht weitere Schiffe und drei Kutter mit je eigener Bauform, sechs neue Hafengebäude mit Tiefe und Arbeitsszenen. Regeln: `STIL.md` 30 und 31.
- Geprüft: alle Bilder Handy und Desktop, Tag und Nacht; langer Stau an acht Häfen; Tempo gebremst alt gegen neu praktisch gleich; Simulator in Safari und als Homescreen-App. Ein Prüfer ohne Vorwissen
  hat alle Schiffstypen richtig benannt, seine Hinweise sind eingearbeitet. **Nicht geprüft:** echtes iPhone.
- Was noch nicht gefällt: `MAENGEL.md`. Entscheidungen: `FRAGEN.md` 22.

## Ladebild, Intro, Strand, Wischen (Auftrag 4)
- **Live:** Intro mit kantigen Klingen (rund 3 s), Ladebild mit derselben Sonne und echtem Fortschritt (erscheint nur, wenn es länger dauert), Sonne wandert an ihren Platz am Himmel,
  nachts als Mond; breitere Strände, kürzere Wellen, Feuer in Sipalay brennt nachts; Wischen durch die Halte mit Finger, Maus und Trackpad, auch am Stau entlang.
- **Logo:** zweite Runde, `AUFTRAG-LOGO.md`.
- Blättern gemessen, längster Hänger: Chrome vierfach gebremst mit langem Stau vorher bis 750 ms, jetzt 50 bis 100 ms. Safari im Simulator wie vorher (etwa 70 bis 90 ms, einzelne Ausreißer).
  Lehre: Ebenen, deren Breite sich beim Nachzeichnen ändert, malt Safari komplett neu; deshalb die feste Breite (`Weite` in `SzeneNeu.tsx`).
- Geprüft: alle Abläufe, Update von der vorigen Fassung ohne Verlust, Simulator in Safari und als Homescreen-App. **Nicht geprüft:** echtes iPhone.

## Stau (Auftrag 3)
- **Teil 1 fertig, live:** eingebaut in die Startseite, richtet sich nach echten Lektionen, drei Schalter unter Profil → Zahnrad → „Straße“. Aufbau: `AUFBAU.md`, Prüfung: `PRUEFEN.md`.
- Geprüft: Update von der vorigen Live-Fassung mit 0, 5 und 21 Tagen Pause (`tests/update.mjs`, Lernstand unverändert), Lektion offline, Absturz und Ladefehler, Simulator Safari und Homescreen.
- **Teile 2 bis 6 fertig, live:** eng, unordentlich, viele Füllfahrzeuge (bis 70 statt 22), Steigerung am Handy, sichtbares Aufrücken. Kleinigkeiten: `MAENGEL.md`. Nicht geprüft: echtes iPhone.

## Davor (Auftrag „Bedienung“, 2026-12-25)
- Übersichtskarte am Desktop, vier Symbole in der unteren Leiste, natives Federn am Handy. Entscheidungen: `FRAGEN.md` 20. Ein Prüfer ohne Vorwissen hat alle vier Symbole richtig gedeutet;
  danach bekam das Wörterbuch ein A und der Hut mehr Kontrast.
- **Nicht geprüft:** wie sich das Scrollen auf dem echten iPhone anfühlt.

## Davor (Auftrag „Lernen und Wiederholen verbessern“, 2026-12-25)
- Hinweise bei Fehlern, Set „Verwechsle ich oft“, Sätze für sichere Wörter, „5 Minuten“, Pausentag, Wochenrückblick, Zahnrad im Profil, Quellen hinter Knopf, neue Symbole und
  Stempel. Aufbau: `AUFBAU.md`, eigene Entscheidungen: `FRAGEN.md` 19.
- Geprüft: Update von der alten Live-Fassung auf derselben Adresse (Karten, Protokolle, XP, Stempel unverändert; die Serie kann durch den Pausentag länger werden), Woche, Zeitzonen
  und zwei Geräte als Simulation (`tests/wiederholen.test.ts`), Simulator in Safari und als Homescreen-App, Prüfer ohne Vorwissen (Funde behoben).
- **Nicht geprüft:** echter Abgleich mit seinem Konto, echtes iPhone.
- Vom Prüfer genannt, bewusst offen: „lakat“ ist „gehen; Reise“ und trotzdem Substantiv (Angabe aus der Quelle, klärt die Muttersprachlerin); manche Beispielsätze haben nur eine
  englische Übersetzung, weil die Quelle keine andere hat.

## Nächste Schritte
1. **Dateien seiner Freundin einarbeiten**, sobald er sie schickt: `node scripts/pruefung-einarbeiten.mjs …`, dann `node scripts/aehnliche-liste.mjs`, `npm run check-data`, und die
   Korrekturen aus `data/pruefung/offen.json` von Hand übernehmen (auch in Beispielen und anderen Sätzen), danach dort löschen.
2. **Logo:** wartet auf seine Wahl. Dabei fragen, ob Intro, Ladebild und Lektionsende auch die Flaggensonne bekommen. Für das neue Icon muss er die App auf dem iPhone löschen und neu anlegen, das löscht dort den Lernstand: Anleitung am Ende von `FRAGEN.md`.
   Seine Rückmeldung zur Länge des Intros steht noch aus.
3. **Auf seinem iPhone ansehen lassen** (noch nie dort geprüft): Intro, Fahrt, Blättern, Nachtlicht, Tempo, Update, Offline, Anmeldung mit Abgleich. Danach die alte Szene löschen
   (Liste unten).
4. **Seine Antworten zu `FRAGEN.md`**, vor allem Logo und Punkt 17.
5. Weitere Ideen: `VORSCHLAEGE.md`.

## Git
- Gearbeitet wird auf `szene-qualitaet`; Der lokale Zweig `main` hinkt hinterher; veröffentlicht wird mit
  `git push origin HEAD:main` (vorher `git fetch`, nie erzwingen).
- `neuer-stil`, `lernen-klarheit` und `feinschliff` sind vollständig in `origin/main` enthalten. `feinschliff` liegt in einem zweiten Ordner
  `../hiligaynon-szene` (keine ungesicherten Änderungen); beides kann nach Rückfrage weg.

## Straßen-Szene: womit ich noch nicht zufrieden bin
- Weitere offene Mängel: `MAENGEL.md`.
- Sigma: Becken ist flacher und hat einen Steinrand, bleibt aber recht rund. Leuchtturm und Flutlicht leuchten ohne sichtbaren Strahl.
- Mann mit Ziege steht an mehreren Landstationen rechts vom Jeepney; Palmen teils genau hinter Strommasten.
- Panay: Beim Losfahren zieht der Mangobaum kurz über den Zebrastreifen.
- Ladenfassaden stammen aus einem Baukasten, ähnliche Häuser kommen vor. Der Jeepney verdeckt im Stand den Eingang vieler Wahrzeichen.

## Alte Szene löschen (erst nach seinem OK vom iPhone)
- Weg können `Szene.tsx`, `gebaeude.tsx`, `vorne.tsx`, `boote.tsx`, `abnutzung.tsx`, `wahrzeichen.tsx`, `wz-*.tsx` in `src/strasse/`, dazu die alten Testseiten.
- Bleiben müssen `farben.ts`, `figuren.tsx`, `abgas.tsx`, `szenen.ts`, `strassenzug.ts`, `orte.json`, `wahrzeichen-namen.ts`, `strasse.css`, `bauten/`: Die App
  oder die neue Szene benutzt sie. `strassenzug.ts` holt sich noch Typen aus `gebaeude.tsx`, das vorher lösen.
- Zurück zum alten Stil ginge notfalls mit einem Revert auf den Stand vor `50c4f98`.

## Ähnliche Wörter, Aufgabenaufbau, Sonne (2026-12-24)
- 214 Gruppen ähnlicher Wörter in `data/aehnlich/gruppen.json` (74 gleich, 104 mit Nuance, 36 leicht zu verwechseln). Bei 119 ist der
  Unterschied nur teilweise belegt (`niedrig`), 21 haben eine konkrete Frage an die Muttersprachlerin.
- Getrennt wird nur innerhalb eines Halts und nur nach hinten, damit geschaffte Lektionen geschafft bleiben. In der letzten Lektion eines
  Halts bleiben deshalb 7 Paare zusammen (dort mit direktem Vergleich); zwei Halte haben Lektionen mit bis zu 11 neue Wörter.
- Erreicht man einen Halt, erscheint weiter der Stempel statt der Sonne.

## Wahrzeichen der neuen Orte
- Nach echtem Vorbild: San Lorenzo (Windpark), Sibunag (Salzgärten), Dingle (Bulabog-Putian), Barotac Nuevo (Pferd Tamasak, Fußballplatz), Dumangas
  (Fährhafen), Banate (Steinkirche, Aussehen frei), Ajuy (Fischteiche), Carles (Leuchtturm Gigantes Norte), Tapaz (Balay Turun-an).
- **Frei gestaltet oder ohne belegtes Vorbild:** Liste in `FRAGEN.md`, Punkt 9, mit seiner Antwort.
- Lage am Wasser unsicher (Feld `unsicher` in `orte.json`): Anilao, Barotac Viejo, Ajuy, San Dionisio, Banate.

## Offen
- 179 der neuen Wörter haben keinen eigenen Satz, ebenso viele Redewendungen. Absicht: kein sicherer Satz vorhanden.
- Acht Wörter weichen von der Schreibweise bei Motus ab (hepe, gobernador, kontrata, limpyo, paminta, sorbetes, sais,
  palanggana); steht in `notizen`.
- Moderne Alltagssprache (Handy, Internet, Social Media) fehlt: dafür gibt es keine der Quellen, nur ihn oder Muttersprachler.
- **Mehr Animationen** (von ihm für später angekündigt): Fahrt zwischen weiter entfernten Halten (Straßenleben und Wellen sind seit 2026-12-24 da).

## Bekannte Probleme
- Angefangene (nicht fertige) Halte: Die Wörter sind innerhalb des Halts neu sortiert, deshalb zeigt der Halt weniger
  fertige Lektionen als vorher. Gelernte Wörter bleiben gelernt und werden nicht neu vorgestellt; fertige Halte bleiben fertig.
- `nutzung: "alltag"` bei den neuen Wörtern ist nur eine Annahme (Quelle ist von 1971), bis jemand sie geprüft hat.
- Testversion als Claude-Link (https://claude.ai/artifact/BaRTRKgUru639GAvZ188UL) zeigt den alten Stil.

## Karte (`karte-prototyp/`): auf Eis seit 2026-12-18
Letzter Stand: Commit `7ef7833`, Relief-Varianten A/B aus SRTM. Er hat keine Variante gewählt.
Nur wieder aufnehmen, wenn er danach fragt.

## Ideen und Aufgeschobenes (nur auf seinen Wunsch starten, erst Entwürfe zeigen)
- **Eigene Wörter hinzufügen:** unterwegs Gehörtes notieren, landet als eigenes Set im Tab Vokabeln.
- **Aufnehmen im Prüfmodus:** der Muttersprachler spricht Wort und Satz gleich ein; daraus wird ein **Hör-Modus**.
- **Lese-Station:** Dialoge aus *Hiligaynon Lessons*, Wörter antippbar.
- **Affix-Übersicht:** mag-, nag-, ga-, ma-, -on, -an, i- … mit Beispielen aus den Sätzen.
- Weitere Grammatik-Halte aus *Hiligaynon Lessons*, soweit noch nicht abgedeckt.
