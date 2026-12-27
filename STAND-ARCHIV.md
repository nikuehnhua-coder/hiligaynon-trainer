# Archiv: abgeschlossene Runden

Nur bei Bedarf lesen. Aktueller Stand: `STAND.md`.

## Großer Feinschliff (2026-12-26)
Auftrag: `auftraege-archiv/AUFTRAG-FEINSCHLIFF.md`, Entscheidungen: `FRAGEN.md` 27, Übriges aus der Fehlersuche: `VORSCHLAEGE.md`.
- **Bedienung:** Schalter für immer Tag; Wiederholen mit zwei Stufen, Wischkarte und „Rückgängig“; Einsprechen ohne automatische Bewertung; der Jeepney steht nur auf der eigenen Linie; rund 30 Fehler aus der Fehlersuche.
- **Startanimation** weich, mit Morgenrot, bricht nicht mehr von selbst ab.
- **Szene:** Concepcion und Ajuy als Nehrung im Meer, flache Mangrovenlandschaft und Salzbeete, eingebettete Hügel und Felsen, frühere Bergketten in Grün, Kanlaon nur auf Negros und klein auf Guimaras, Glocke von Pan-ay,
  Mangroven, Strandgut, Kielwasser, Fahrzeuge mit Tiefe und acht andere Jeepneys.
- Geprüft: Update von der vorigen Live-Fassung ohne Verlust, Abgleich altes gegen neues Gerät, 113 Logik-Tests, Nähte, Verkehr, iPhone-Simulator in Safari und vom Homescreen (Orte tags und nachts, Start gefilmt, je 14 Aufgaben einer Lektion).
  Alle Abläufe grün; im Gesamtlauf fielen neun unter Last aus, einzeln wiederholt laufen sie (vier davon waren Tests, die noch den alten Bildschirm erwarteten). Tempo beim Wischen wie vorher, nachts mit langem Stau eine Spur zäher.
- **Nicht geprüft:** echtes iPhone, echter Abgleich mit seinem Konto (nur mit nachgestelltem Server).
- Einen Prüfer ohne Vorwissen gab es für Ajuy, Concepcion, Mangrove School und Sibunag: Concepcion erkannte er sofort als Straße mitten im Meer.

## Neun Wahrzeichen getauscht (2026-12-25)
- **Live:** Roxas City (Kathedrale, Museum), Pilar (Höhle), Dao (Baum, Kirche), Sigma (Plaza), Mambusao (Kirche), Bago (Balay ni Tan Juan), Himamaylan (Kota), Kabankalan (Mag-aso), Concepcion (Pan de Azucar).
  Alte Zeichnungen, Flussbrücke und Bambusfloß sind aus der App entfernt (in git). Entscheidungen und Erfundenes: `FRAGEN.md` 26, Regeln: `STIL.md` 33, Quellen: `referenzen/QUELLEN.md`.
- Geprüft: neun Halte und Nachbarn, Handy und Desktop, neun Halte auch nachts; lint, test, build; Fahrt an Kabankalan bei gebremstem Prozessor wie am Nachbarhalt. **Nicht geprüft:** Simulator, echtes iPhone (so bestellt).
- Fotos: 32 von 40 erlaubten geladen. **Nächster Auftrag von ihm:** Berge, Fahrzeuge, Mangroven und andere Mängel.

## Korrekturen, Einsprechen, Hören (2026-12-25)
- **Live:** Ein Wisch ist genau ein Halt; Scrollen am Handy ohne Springen (eigener Scrollbereich); alle 52 alten Aufnahmen gelöscht. Einsprechen auf `…/?review`, Einarbeiten mit Kontrollseite, Hör-Modus,
  Höraufgaben in Lektion und Wiederholen, „Gerade kein Ton“. Aufbau: `AUFBAU.md` („Ton“, „Einsprechen“, „Hören“), Ablauf beim Einarbeiten: `PRUEFEN.md`, Entscheidungen: `FRAGEN.md` 25.
- **Es gibt noch keine Aufnahme.** Der Hör-Modus zeigt deshalb nur, wie viele Wörter fehlen; Höraufgaben und Lautsprecher erscheinen von selbst, sobald Dateien von ihr eingearbeitet sind.
- Geprüft: ganzer Weg mit künstlicher Stimme (Chromium, WebKit, Simulator), 1200 Aufnahmen auf einmal, ihre Antworten nach dem Update unverändert, Update von der vorigen Fassung, alle Abläufe.
  **Nicht geprüft:** echtes Mikrofon, echte Stimme, echtes iPhone und Android, das Teilen-Menü mit großen Dateien, das Veröffentlichen echter Töne in den Zweig `ton`.

## Aufträge vom 2026-12-25: alle fünf fertig und live
Lernen und Wiederholen, `AUFTRAG.md` (Bedienung), `AUFTRAG-STAU.md`, `AUFTRAG-INTRO.md`, `AUFTRAG-SCHIFFE.md`.

**Danach am selben Tag:**
- `AUFTRAG-LOGO.md`: **fertig und live.** Bisheriges Motiv, Sonne halb im Meer, Meer höher, Lichter auf den Wellenkämmen. Intro, Ladebild und Lektionsende sind unverändert.
- `AUFTRAG-LINIEN.md`: **fertig und live.** Abschnitt „Neue Linien“.
- `AUFTRAG-SCHULEN.md`: **fertig und live** (alle drei Schritte). Abschnitt „Schulen und Zweckbauten“.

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

## Stau hinter dem Jeepney, Testversion (2026-12-25)
- **Nur eine Testseite, nichts davon in der echten App** (auch nicht die neue Verkehrsordnung) und nicht veröffentlicht. Start: `npm run stau`, dann http://localhost:4290/.
  Liegt auf `szene-qualitaet`, nicht gepusht. Aufbau: `AUFBAU.md`, Prüfen: `PRUEFEN.md`, seine Entscheidungen: `FRAGEN.md` 15 bis 17.
- Geprüft: Bilder aller Stufen an Jaro, Passi, Oton (Handy, Desktop, Tag, Nacht), Bedienung per Skript, Kamerafahrt als Bildfolge und im Simulator gefilmt (iPhone 17, Safari),
  Bildrate vierfach gebremst (17 ms je Bild, normale Fahrt mit vollem Stau wie ohne), zwei Prüfer ohne Vorwissen, alle App-Abläufe, `verkehr`, `tempo`, `luecken` und `naehte` (Linien 1 und 2, 0 Funde).
- **Nicht geprüft:** echtes iPhone, Testseite als App vom Homescreen, andere Orte als die drei nur stichprobenweise.
- Lernstand, Wörter und `halte.json` unverändert.

## Prüfseite, Intro-Anfang, Notizen (2026-12-24)
- **Prüfseite für seine Freundin** (`…/?review`): Antworten gehen nicht mehr verloren, Grammatik-Lektionen als eigener Bereich, mehrere Dateien lassen sich einarbeiten.
  Link und englische Nachricht hat er bekommen.
- **Intro, erster Teil neu:** räumlicher Strudel in die Tiefe. B „Kräftiger“ ist eingebaut und von ihm so entschieden; A „Ruhiger“ und die bisherige Fassung stehen auf `/logo/`.
- Geprüft: Logik-Tests, alle App-Abläufe (drei davon wegen Überlast des Macs einzeln wiederholt, dann grün), Prüfseite live am Handy- und Desktop-Format, 365 Grammatik-Stücke in Safari im Simulator, Teilen-Menü im Simulator. Intro als Bildfolge
  hochkant und quer, im Simulator (iPhone 17) in Safari und vom Homescreen gefilmt. Flüssig: 17 ms je Bild, auch sechsfach gebremst; Rechenzeit wie bei der alten Fassung.
- **Nicht geprüft:** echtes iPhone, Android, Messenger-Browser, offline, Abgleich mit seinem Konto. Szene selbst unverändert, deshalb `luecken`, `naehte`, `verkehr`, `tempo` nicht wiederholt.
- Lernstand: an Wörtern, `halte.json` und Datenbank wurde nichts geändert.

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

## Fertig und live (2026-12-22)
- **Neue Lektionen** mit drei Phasen, 8–10 Wörter, 1528 Sätze (482 aus den Lehrbüchern, 1046 selbst gebaut, „niedrig“).
- **Tab Vokabeln** mit Sets und vier Übungsarten.
- **Prüfmodus** für Muttersprachler samt Einarbeitung der Ergebnisse.
- **585 neue Wörter** (Stufe 5 und ein Halt Musik auf Linie 4), zusammen 1755. Nur 11 davon sind doppelt belegt.
- **Linie 5 Nord-Iloilo** mit 13 Halten, dazu Tapaz auf Linie 4; Soccsksargen ist jetzt Linie 6 und wartet auf Wörter.
- **Desktop-Startseite** mit waagrechtem Fahrplan, größere Satzaufgaben am Desktop.

# Aus STAND.md, Aufträge 1 bis 5 vom 2026-12-25

## Schiffe und Häfen (Auftrag 5)
- **Live:** langes Containerschiff in Lapuz, acht weitere Schiffe und drei Kutter mit je eigener Bauform, sechs neue Hafengebäude mit Tiefe und Arbeitsszenen. Regeln: `STIL.md` 30 und 31.
- Geprüft: alle Bilder Handy und Desktop, Tag und Nacht; langer Stau an acht Häfen; Tempo gebremst alt gegen neu praktisch gleich; Simulator in Safari und als Homescreen-App. Ein Prüfer ohne Vorwissen
  hat alle Schiffstypen richtig benannt, seine Hinweise sind eingearbeitet. **Nicht geprüft:** echtes iPhone.
- Was noch nicht gefällt: `MAENGEL.md`. Entscheidungen: `FRAGEN.md` 22.

## Ladebild, Intro, Strand, Wischen (Auftrag 4)
- **Live:** Intro mit kantigen Klingen (rund 3 s), Ladebild mit derselben Sonne und echtem Fortschritt (erscheint nur, wenn es länger dauert), Sonne wandert an ihren Platz am Himmel,
  nachts als Mond; breitere Strände, kürzere Wellen, Feuer in Sipalay brennt nachts; Wischen durch die Halte mit Finger, Maus und Trackpad, auch am Stau entlang.
- **Logo:** fertig, `AUFTRAG-LOGO.md`.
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
