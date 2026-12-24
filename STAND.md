# Stand und nächste Schritte

Stand: 2026-12-24. Regeln und Aufbau stehen in `CLAUDE.md`, der Zeichenstil in `STIL.md`. Alles Fertige ist online, nichts ist angefangen.
Die drei Teile der Szenen-Runde und der Nachtrag (Intro, Übergang, Ladebildschirm) sind abgeschlossen; `AUFTRAG.md` ist abgehakt und wird vom nächsten Auftrag ersetzt.

## Nächster konkreter Schritt
0. **Icon und Intro**: Rückmeldung von ihm abwarten (`FRAGEN.md` 12 bis 14: Fassung A oder B, Länge, Icon). Für das neue Icon muss er die App auf dem iPhone
   löschen und neu anlegen, das löscht dort den Lernstand. Anleitung: Ende von `FRAGEN.md`. Ob er es gemacht hat, ist offen. Der Abgleich mit seinem
   Konto ist von mir nicht getestet.
1. **Auf seinem iPhone ansehen lassen** (noch nie dort geprüft): Fahrt, Blättern, Wellen, Nachtlicht, Tempo; dazu neue Lektionen,
   Tab Vokabeln, Update, Offline, Anmeldung mit Abgleich, Intro (läuft es flüssig?). Im Simulator ist das meiste durchgesehen, das ersetzt das echte Gerät nicht. Danach die alte Szene löschen (Liste unten).
2. **Seine Antworten zu `FRAGEN.md`** einarbeiten, vor allem Punkt 9: welche Wahrzeichen er ersetzt haben will (17 Vorschläge mit Beleg).
3. **Nächster Auftrag von ihm:** angekündigt ist eine Kamerafahrt durch die Szene nach dem Intro. Der Anschluss liegt bereit (`nachIntro` in `src/intro/buehne.ts`).
   Nicht ohne seinen Auftrag anfangen. `AUFTRAG.md` dann ersetzen. Simulator: Ablauf und Geräte in `CLAUDE.md`, Abschnitt Technik.
4. **Prüflink an seine Freundin** (Profil → Prüflink, `?review`), zuerst „Similar words – We are unsure“ (125 Fälle, dieselben in
   `AEHNLICHE-WOERTER.md`). Ergebnisdatei mit `scripts/pruefung-einarbeiten.mjs` einlesen, danach `node scripts/aehnliche-liste.mjs`.
   Auch die übrigen neuen Wörter und Sätze sind ungeprüft.
5. Ideen für die App: `VORSCHLAEGE.md` (nach Wirkung sortiert, nur auf seinen Wunsch bauen).

## Git
- Gearbeitet wird auf `szene-qualitaet`, gleichauf mit `origin/main`. Der lokale Zweig `main` hinkt hinterher; veröffentlicht wird mit
  `git push origin HEAD:main` (vorher `git fetch`, nie erzwingen).
- `neuer-stil`, `lernen-klarheit` und `feinschliff` sind vollständig in `origin/main` enthalten. `feinschliff` liegt in einem zweiten Ordner
  `../hiligaynon-szene` (keine ungesicherten Änderungen); beides kann nach Rückfrage weg.

## Straßen-Szene (neuer Stil live seit 2026-12-23, Qualitätsrunde fertig am 2026-12-24)
- Alle 76 Stationen der fünf Linien (davon 21 Schulen) und alle Strecken durchgesehen, je Linie von einem frischen Bildprüfer kontrolliert.
  Protokoll je Station in `MAENGEL-ARCHIV.md`, Regeln daraus in `STIL.md` 14–19. Linie 6 (Soccsksargen) hat keine Wörter und deshalb keine Bilder.
- Neu in der Runde: Startknopf am MacBook ohne Scrollen, durchgehende Wellen, natürliche Uferübergänge, fünf neue Wahrzeichen auf Linie 5,
  Wasserfall Sigma, Flüsse in Bago und Dao, Himmel und Landschaft je Linie, eigenes Nachtlicht mit Nachtszenen.
- **Tempo** (am Mac, iPhone-Größe mit vierfach gebremstem Prozessor): Fahrt unverändert flüssig, 17 ms je Bild, je Fahrt ein Hänger von
  50–70 ms. Laden rund 1,8 s. Die Szene hat 8.000–11.000 Teile: vor mehr Animation zwischenspeichern.
- Vorher/Nachher-Bilder: `abnahme/bilder/vergleich/` (nur auf diesem Rechner).

## Runde „Wege, Mängel Linie 1 und 2, Wolken“ (Teil 1 von 3, 2026-12-24)
- Neu: Wege aus einem Stück, eigene Vorplätze, eine Szene je Wiese, Brandung, Wolken, angestrahlte Wahrzeichen. Protokoll in `MAENGEL-ARCHIV.md`,
  Regeln in `STIL.md` 20–25. Gilt für alle fünf Linien.
- Tempo im direkten Wechsel mit der vorherigen Fassung gemessen (Linie 1, Tag und Nacht): gleich flüssig, 17 ms je Bild, ein bis zwei kurze
  Hänger je Fahrt. Laden 1,8 statt 1,4–1,7 s. Die Wolken brauchten zuerst 4.000 Teile, zusammengefasst sind es rund 1.000: neue Formen immer in Schichten bündeln.
- Lernstand: an Wörtern, `halte.json` und Datenbank wurde nichts geändert.

## Runde „Wahrzeichen, Boote, Berge“ (Teil 2 von 3, 2026-12-24)
- Neu: Markt von Oton, Red Church mit flachem Reisfeld und Carroza-Rennen in Pavia, Kirche von Cabatuan (alle nach seinen Fotos), Boote auf der Dünung,
  große Bergkette und Kanlaon je Ort nach echter Lage. Checkliste in `AUFTRAG.md`, Regeln in `STIL.md` 16, 26 und 27.
- Alle Halte tags (Desktop) und nachts (Handy) sowie alle Strecken auf Bögen durchgesehen; Oton, Pavia, Cabatuan und Bacolod von einem Prüfer ohne Vorwissen.
- Prüfungen: 34 Logik-Tests, alle App-Abläufe, 1.176 Ansichten ohne Lücken, 180 ohne Nähte, Verkehr, Startknopf und freie Gipfel in Ordnung.
- **Tempo** im direkten Vergleich mit der vorherigen Fassung (iPhone-Größe, Prozessor vierfach gebremst): gleich flüssig, 17 ms je Bild, zwei kurze Hänger
  von 80–120 ms je Fahrt. Laden rund 2 s, 7.000–11.000 Teile. Kurz nach der Ankunft wird der nächste Halt vorbereitet; das hält einmal rund 0,3 s an
  (gebremst), in der alten Fassung genauso. Oton ist der schwerste Halt.
- Lernstand: an Wörtern, `halte.json` und Datenbank wurde nichts geändert.

## Runde „Simulator, Icon, Intro“ (Teil 3 von 3, 2026-12-24)
- Neu: iPhone-Simulator mit Helfern (`tests/simulator/`), neues Icon in allen Fassungen, Intro beim Öffnen, gerades Zieltor in Pavia.
- Im Simulator gefunden und behoben: Tastatur wurde unter iOS 27 nicht erkannt, nach dem Tippen blieb unten ein Streifen frei, lange Fragen verschwanden hinter
  der Tastatur, Safari-Leisten hatten falsche Farben, vor dem Intro war der Bildschirm über eine Sekunde weiß.
- Rest: Beim Kaltstart vom Homescreen blendet iOS manchmal rund eine Drittelsekunde weiß ein, bevor die Seite zeichnen darf. Quer auf dem Handy muss man zum
  Startknopf scrollen.
- Geprüft: 34 Logik-Tests, alle App-Abläufe, Verkehr, Startknopf; Lücken (312 Ansichten) und Nähte nur auf Linie 2, weil sich nur Pavia geändert hat.
  Nicht geprüft: Offline im Simulator, Icon auf einem Android-Gerät, `tempo.mjs` und `gipfel.mjs`, echtes iPhone.
- Lernstand: an Wörtern, `halte.json` und Datenbank wurde nichts geändert.

## Nachtrag zu Teil 3: Intro, Übergang, eine Sonne, Ladebildschirm (2026-12-24)
- Neu: Die Sonne des Intros wandert an ihren Platz in der Straßen-Szene, nachts wird sie zum Mond. Zweite Fassung auf der Prüfseite `/logo/`. Logo, Intro und Lektionsende
  haben dieselbe Sonne. Ladebildschirm mit vereinfachtem Island Queen, der nie hängen bleibt. Sonne und Mond stehen in der Szene immer ganz im Bild.
- Am Schluss gefunden und behoben: Antippen wartete auf die Straße; Teile der Szene bewegten sich noch ein paar Millisekunden, als das Intro schon weg war.
- Geprüft: 34 Logik-Tests, alle App-Abläufe samt Notfällen, Verkehr, Startknopf, Gipfel, 1.176 Ansichten aller fünf Linien
  ohne Lücken, 180 ohne Nähte.
- **Tempo**: Intro 17 ms je Bild, auch sechsfach gebremst; Fahrt unverändert 17 ms je Bild, zwei Hänger bis 83 ms (vierfach gebremst), Laden 1,8 s.
- Simulator (abends, je eine ganze Lektion und 17 Stationen aller Linien): kleines iPhone (17e) und großes (18 Pro Max), beide in Safari und vom Homescreen, alles in Ordnung.
  Die zwei Korrekturen oben waren beim großen iPhone vom Homescreen schon dabei, beim kleinen noch nicht. Start vom Homescreen gefilmt: kein weißer Blitz, Übergang in die
  Nacht ohne Sprung; der Simulator selbst zeigt vorher einige Sekunden Schwarz und das Startbild.
  **Nicht geprüft:** offline im Simulator, Tagesansicht im Simulator (nur im Browser), Android, echtes iPhone.
- Lernstand: an Wörtern, `halte.json` und Datenbank wurde nichts geändert.

**Womit ich noch nicht zufrieden bin**
- Offenes aus dieser Runde steht in `MAENGEL.md`.
- Sigma: Becken ist flacher und hat einen Steinrand, bleibt aber recht rund. Leuchtturm und Flutlicht leuchten ohne sichtbaren Strahl.
- Mann mit Ziege steht an mehreren Landstationen rechts vom Jeepney; Palmen teils genau hinter Strommasten.
- Panay: Beim Losfahren zieht der Mangobaum kurz über den Zebrastreifen.
- Ladenfassaden stammen aus einem Baukasten, ähnliche Häuser kommen vor. Der Jeepney verdeckt im Stand den Eingang vieler Wahrzeichen.

**Alte Szene löschen (erst nach seinem OK vom iPhone)**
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

## Fertig und live (2026-12-22)
- **Neue Lektionen** mit drei Phasen, 8–10 Wörter, 1528 Sätze (482 aus den Lehrbüchern, 1046 selbst gebaut, „niedrig“).
- **Tab Vokabeln** mit Sets und vier Übungsarten.
- **Prüfmodus** für Muttersprachler samt Einarbeitung der Ergebnisse.
- **585 neue Wörter** (Stufe 5 und ein Halt Musik auf Linie 4), zusammen 1755. Nur 11 davon sind doppelt belegt.
- **Linie 5 Nord-Iloilo** mit 13 Halten, dazu Tapaz auf Linie 4; Soccsksargen ist jetzt Linie 6 und wartet auf Wörter.
- **Desktop-Startseite** mit waagrechtem Fahrplan, größere Satzaufgaben am Desktop.

## Wahrzeichen der neuen Orte
- Nach echtem Vorbild: Pototan (Lichterfest), Dingle (Bulabog-Putian), Barotac Nuevo (Pferd Tamasak, Fußballplatz), Dumangas
  (Fährhafen), Banate (Steinkirche, Aussehen frei), Ajuy (Fischteiche), Carles (Leuchtturm Gigantes Norte), Tapaz (Balay Turun-an).
- **Frei gestaltet oder ohne belegtes Vorbild:** Liste mit Gegenvorschlägen in `FRAGEN.md`, Punkt 9.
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
- **Wochenrückblick** im Profil: gelernt, wiederholt, schwerste Wörter.
- Weitere Grammatik-Halte aus *Hiligaynon Lessons*, soweit noch nicht abgedeckt.
