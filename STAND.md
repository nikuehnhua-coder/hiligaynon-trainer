# Stand und nächste Schritte

Stand: 2026-12-24. Regeln und Aufbau stehen in `CLAUDE.md`, das Konzept in `KONZEPT.md`.

## Zwischenstand Qualitätsrunde (2026-12-24, wegen Nutzungslimit unterbrochen)
- Online: Linien 1–3 (Commit 66713f3). Alles Weitere liegt nur auf dem Zweig `szene-qualitaet`, nicht veröffentlicht.
- Linie 4: eigene Feldszenen (`feldszenen.tsx`), Funde des Bildprüfers größtenteils behoben und am Tag angesehen. Offen: Nachtbilder nach den
  Korrekturen ansehen, `luecken 4` in den übrigen Größen, `luecken` 1/2/3/5, `naehte`, `start`, `verkehr`, `ablauf`, Tabelle in `MAENGEL.md`, dann veröffentlichen.
  Noch nicht behoben: Mangobaum verdeckt beim Weiterfahren in Panay kurz den Zebrastreifen; Läden leuchten nachts als helle Fläche;
  Verkaufswagen nachts ohne Licht; spitze Zacken an der Uferlinie rechts von Roxas.
- Linie 5: Höhle (Dingle), Bronzepferd (Barotac Nuevo), Teiche (Ajuy), Dachfisch (Estancia), Leuchtturmfels (Carles) neu in `wz5b.tsx`, einmal
  angesehen; danach kleine Korrekturen (Wegenden, Fahnenmast, Flosse), noch nicht neu fotografiert. Durchsicht, Bildprüfer und Prüfskripte fehlen.
- Danach: Tempo messen, Vorher/Nachher-Bilder, ehrliche Restliste.

## Nächster konkreter Schritt
1. **Auf seinem iPhone ansehen lassen** (neuer Stil ist seit 2026-12-23 live): Fahrt, Blättern, Tageszeit, Tempo. Zurück geht es notfalls
   mit einem Revert auf den Stand vor `50c4f98`. Seine Antworten zu `FRAGEN.md` einarbeiten.
2. **iOS-Simulator** (er will ihn später einrichten, Bereich „iOS Simulator“): Xcode 27.3 ist da, es fehlt nur die iOS-Laufzeit. Dann App im
   iPhone-Safari prüfen.
3. Auf seinem iPhone prüfen lassen: neue Lektionen, Tab Vokabeln, Update, Offline, Anmeldung mit Abgleich.
4. Prüflink an seine Freundin (Profil → Prüflink, `?review`), zuerst „Similar words – We are unsure“ (125 Fälle, dieselben in
   `AEHNLICHE-WOERTER.md`). Ergebnisdatei mit `scripts/pruefung-einarbeiten.mjs` einlesen, danach `node scripts/aehnliche-liste.mjs`.
   Auch die übrigen neuen Wörter und Sätze sind ungeprüft.

## Qualitätsrunde Straßen-Szene (Auftrag C, läuft seit 2026-12-24)
- Funde und Behebungen je Station: `MAENGEL.md`. Neue Regeln für Fels, Wasser, Felder, Übergänge und Nachtlicht: `STIL.md` 14–19.
- **Fertig**: Startknopf und Nahtlinien, neue Wellen und Ufer, Himmel und Landschaft je Linie, Nachtlicht, Sigma, **Linien 1 und 2**.
- **Linie 3 fertig und online.** **In Arbeit**: Linie 4. **Offen**: Linie 5, danach Tempo-Vergleich, Vorher/Nachher, Restliste.
- Prüfungen: `luecken.mjs [linie]` (jetzt mit flachen und breiten Größen, Browserzoom, vollem Vordergrund, Standfestigkeit),
  `naehte.mjs`, `start.mjs`, `verkehr.mjs`, `tempo.mjs 1:0` (Linie:Halt). Verkehr, Tempo und `npm run ablauf` immer allein laufen lassen.

## Ähnliche Wörter, Aufgabenaufbau, Sonne (2026-12-24)
- 214 Gruppen ähnlicher Wörter in `data/aehnlich/gruppen.json` (74 gleich, 104 mit Nuance, 36 leicht zu verwechseln). Bei 119 ist der
  Unterschied nur teilweise belegt (`niedrig`), 21 haben eine konkrete Frage an die Muttersprachlerin.
- Getrennt wird nur innerhalb eines Halts und nur nach hinten, damit geschaffte Lektionen geschafft bleiben. In der letzten Lektion eines
  Halts bleiben deshalb 7 Paare zusammen (dort mit direktem Vergleich); zwei Halte haben Lektionen mit bis zu 11 neue Wörter.
- Erreicht man einen Halt, erscheint weiter der Stempel statt der Sonne.

## Feinschliff der Straßen-Szene (2026-12-24)
**Gebaut**
- **La Carlota**: Zuckerbahn mit Tiefe, Zuckerrohr- und Reisfelder vorn neu (`zuckerbahn.tsx`, `rohr.tsx`).
- **Strände** folgen überall der Küstenlinie; Wellen laufen heran, Schaum, nasser Sand, versetzt; am Kai nur Schwappen
  (`strand.tsx`, `wellen.tsx`). „Bewegung reduzieren“ zeigt ein ruhiges Bild.
- **Tricycles** nach Fotos aus Iloilo (`tricycle.tsx`, ansehen: http://localhost:5173/katalog/fahrzeuge/): vier Bauarten, Farbvarianten,
  in der Provinz einfacher und älter. Verkehr (`verkehr.tsx`) entsteht und verschwindet nur außerhalb des Bildes, Räder drehen zum Tempo.
- **Kleine Geschichten** (`geschichten.tsx`): 13 Szenen vorn (Karaoke, Eiswagen, Picknick, Hängematte, Waschtag, Brettspiel, Grill …),
  dazu Basketballspiel, Reispflanzer, Teichfloß, Badende, Blumenpflücker. Kais mit wechselnder Fracht, Kuttern und Möwen.

**Prüfungen** (Testserver muss laufen, nie neben `npm run ablauf`)
- `node tests/szene/luecken.mjs [linie …]`: alle Stationen und die Mitte jeder Fahrt, Desktop und iPhone (294 Ansichten, knapp 1 Minute).
  Findet Löcher, schnurgerade Schrägen, leere Flächen, harte Kanten. Gegenstände tragen `data-ding`, der Sportplatz `data-glatt`.
- `node tests/szene/verkehr.mjs`: Fahrzeuge springen nicht, Räder passen zum Tempo.

**Gefundene und reparierte Stellen** (Grund: Sand und Wiese wurden an Grenzen als gerades Dreieck gezeichnet)
- Linie 1: Jaro–Molo, Molo–Eskwelahan, Eskwelahan–Mandurriao, Eskwelahan–Arevalo, Eskwelahan–Lapuz, zwischen zwei Eskwelahan-Halten.
- Linie 2: Pavia–Eskwelahan, Eskwelahan–Oton.
- Linie 3: Cadiz–Sagay, Sagay–Bago, Eskwelahan–Himamaylan, Eskwelahan–Kabankalan, Kabankalan–Sipalay, Sipalay–San Carlos,
  Eskwelahan–Escalante.
- Linie 4: Roxas City–Panay, Panay–Eskwelahan, Eskwelahan–Pontevedra, Pilar–Mambusao, Mambusao–Sigma, Sigma–Dao, Dumarao–Tapaz.
- Linie 5: Pototan–Dingle, Dingle–Barotac Nuevo, Dumangas–Anilao, Anilao–Banate, Banate–Barotac Viejo, Barotac Viejo–Ajuy,
  Concepcion–Sara, Sara–San Dionisio, San Dionisio–Estancia, Estancia–Carles.
- Leere Flächen: Victorias, Bago, La Carlota, Kabankalan, San Carlos, Pototan, Barotac Nuevo, Dumangas, Estancia, Grasstreifen unter der
  Straße auf allen Linien. Stumpfe Gehwegenden an jedem Wechsel Stadt–Land.

**Mängelliste je Linie** (erledigt, wenn nicht anders vermerkt)
- 1 Iloilo City: Parks menschenleer, Sportplatz ohne Spieler, Pflasterplatz leer, Kai gleichförmig.
- 2 Panay & Guimaras: Wiesen mit einzeln aufgereihten Kleinigkeiten, keine Geschichten.
- 3 Negros: leere Wiesen (Talisay, Silay, Bergschule), viel leeres Hafenwasser, Wasserbüffel mit eckigem Wasserfleck.
- 4 Capiz: Teiche und Kanal ohne Menschen, Reisfelder ohne Arbeit.
- 5 Nord-Iloilo: Sportplatzrand, Blumen- und Reisfeld hörten vorn zu früh auf.
- Offen: Geschichten wiederholen sich ab etwa der achten Station einer Linie (mit anderen Leuten und Farben); Schatten folgen nicht der Tageszeit.

## Neuer Stil: alle Stationen gezeichnet (live seit 2026-12-23)
Ansehen: http://localhost:5173/strasse-prototyp/neu/ (Linie, Halt und Tageszeit wählbar). Übersicht: `abnahme/index.html`,
neu aufnehmen mit `node abnahme/aufnehmen.mjs` (die Bilder selbst liegen nicht im Repo).

**Erledigt**
- Alle 76 Stationen der fünf Linien, davon 21 Schulen, jede mit eigenem Bild, eigenen Nachbarhäusern und eigener Uferszene.
- Provinz-Bibliothek mit 53 Bausteinen: Hütten, Holzhäuser, Kapellen, Dorfleben, Felder; regional verschieden (Mango auf Guimaras,
  Zuckerrohr und Kanlaon auf Negros, Fischteiche und Muscheln in Capiz). Straße in der Provinz schmaler, mit Erdrand.
- Alle 27 Uferübergänge fließend: Gras, Dünen, Sand, flaches Wasser. Vier verschiedene Hafenecken.
- Tageszeit nach Geräteuhr, Leben in der Szene, „Bewegung reduzieren“, Ladebildschirm, Vorladen des nächsten Halts.
- Kleine Verbesserungen in der App (siehe Ende von `VORSCHLAEGE.md`).
- Geprüft: Typen, lint, Tests, Build, Browser-Abläufe. Fahrt im iPhone-Format mit vierfach gebremstem Prozessor: meist 60 Bilder/s, je Fahrt
  einzelne Ruckler von 150–250 ms; Start gut 1 s; keine Fehler in der Konsole. Browser-Abläufe nie neben anderen Browser-Skripten laufen
  lassen: Unter Last schlagen sie mit Zeitüberschreitungen fehl.

**Offen**
- Nicht auf einem echten iPhone geprüft. Eingebaut und veröffentlicht am 2026-12-23.
- Die alte Szene (`src/strasse/Szene.tsx`, `wz-linie*.tsx`, `gebaeude.tsx` …) steckt nicht mehr in der App, nur noch in Testseiten und
  Katalog. Sie bleibt als Rückweg, bis er den neuen Stil auf dem iPhone bestätigt hat; dann löschen.
- Linie 6 (Soccsksargen) hat keine Wörter und deshalb keine Bilder.

**Wo ich selbst nicht zufrieden bin**
- Die Schatten fallen immer nach links, auch abends. Himmel und Licht ändern sich, die Schattenrichtung nicht.
- Ladenfassaden stammen aus einem Baukasten: Zwischen zwei Halten sieht man gelegentlich ähnliche Häuser.
- Der Jeepney verdeckt im Stand den unteren Teil des Wahrzeichens, Eingänge sind deshalb oft nur beim Fahren zu sehen.
- Der Hintergrund (Berge, Palmen) ist auf allen Linien ähnlich; nur Negros hat mit dem Kanlaon ein eigenes Merkmal.

**Aufbau** (`src/strasse/neu/`): `stationen.tsx` (Beschreibung einer Station), `ort1–5.tsx` (Stationen je Linie), `wahrzeichen.tsx` und
`wz1–5.tsx` (Wahrzeichen), `schulen*.tsx`, `bauteile-wz.tsx` (Baukasten), `zeile.tsx` (Reihenhäuser), `stuecke.tsx` (Verzeichnis Provinz),
`strandmotive.tsx`/`hafenmotive.tsx` (Uferszenen), `ufer.tsx` (Übergänge), `tageszeit.ts`, `vordergrund.tsx` (Dinge und Felder), `SzeneNeu.tsx` (Ebenen, Fahrt).
Kontaktbogen: `?wz=linie2&zoom=2`, Einzelteile `?bogen=haus`.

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
- **Frei gestaltet, echtes Motiv gesucht:** Anilao, Barotac Viejo, Concepcion, Sara, San Dionisio, Estancia.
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
- Nicht auf echtem iPhone oder im Simulator geprüft (Xcode ist da, aber noch kein iPhone-Simulator: muss er im Bereich „iOS Simulator“ einrichten).
- Leistung: Die Szene hat 6.000–9.000 SVG-Elemente. Vor mehr Animation vereinfachen.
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
- **Startanimation:** drei Entwürfe hat er abgelehnt; bei Bedarf neue Ideen im Stil der Straßen-Ansicht.
- Weitere Grammatik-Halte aus *Hiligaynon Lessons*, soweit noch nicht abgedeckt.
