# Stand und nächste Schritte

Stand: 2026-12-25. Regeln stehen in `CLAUDE.md`, der Aufbau in `AUFBAU.md`, abgeschlossene Runden in `STAND-ARCHIV.md`.

## Pausiert am 2026-12-25 (Wunsch von Nikolas, Guthaben)
Laufender Auftrag: `AUFTRAG-FEINSCHLIFF.md`. Blöcke 1 und 2 sind fertig und veröffentlicht (bis ae49a1a).
- **Block 3 Startanimation: halb fertig, nur örtlich gesichert (Zweig `szene-qualitaet`), nicht veröffentlicht.** Gebaut: weicher Strahlenflug mit einer Biegung,
  fließende Farben, Morgenrot, neue Strahlenform, Auflösung vorab per `probe`, kein Abbruch bei Größenänderung, weiches Antippen. In Einzelbildern (50 ms, 0,3 bis 2,25 s) angesehen.
- Noch offen in Block 3: Ablauf wirklich laufen lassen, Übergang in die Szene, Zeitlupe, Leiste hinter der Uhr, Desktop, Ladebild und Lektionsende mit der neuen Form,
  Berührung zwischen dem letzten Bündel und dem oberen (0,90 bis 1,05 s), `node tests/ablauf/alle.mjs intro`, `tests/szene/intro-tempo.mjs`. Danach Blöcke 4 bis 6.
- `FEHLERLISTE.md`: Ergebnis der Fehlersuche (14 Fehler, 15 Texte/Knöpfe, 10 Geschmacksfragen), noch nichts davon behoben. Zeilennummern gelten für Commit 5422589.
- In den Notizen (`AUFBAU.md`, `PRUEFEN.md`) fehlen Block 1 bis 3 noch.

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

## Nächste Schritte
1. **Dateien seiner Freundin einarbeiten**, sobald er „Arbeite die Dateien ein“ schreibt: Ablauf in `PRUEFEN.md`. Beim ersten Mal genau hinsehen, die Grenzwerte der technischen Prüfung (`src/ton.ts`) kennen noch keine echte Stimme.
2. **Neues Icon auf sein iPhone:** Dafür muss er die App auf dem iPhone löschen und neu anlegen, das löscht dort den Lernstand: Anleitung am Ende von `FRAGEN.md`.
   Seine Rückmeldung zur Länge des Intros steht noch aus.
3. **Auf seinem iPhone ansehen lassen** (noch nie dort geprüft): Intro, Fahrt, Blättern, Nachtlicht, Tempo, Update, Offline, Anmeldung mit Abgleich. Danach die alte Szene löschen
   (Liste unten).
4. **Seine Antworten zu `FRAGEN.md`**, vor allem Punkt 17.
5. Weitere Ideen: `VORSCHLAEGE.md`.

## Git
- Gearbeitet wird auf `szene-qualitaet`; Der lokale Zweig `main` hinkt hinterher; veröffentlicht wird mit
  `git push origin HEAD:main` (vorher `git fetch`, nie erzwingen).
- `neuer-stil`, `lernen-klarheit` und `feinschliff` sind vollständig in `origin/main` enthalten. `feinschliff` liegt in einem zweiten Ordner
  `../hiligaynon-szene` (keine ungesicherten Änderungen); beides kann nach Rückfrage weg.

## Straßen-Szene: womit ich noch nicht zufrieden bin
- Weitere offene Mängel: `MAENGEL.md`.
- Leuchtturm und Flutlicht leuchten ohne sichtbaren Strahl.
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
- **Lese-Station:** Dialoge aus *Hiligaynon Lessons*, Wörter antippbar.
- **Affix-Übersicht:** mag-, nag-, ga-, ma-, -on, -an, i- … mit Beispielen aus den Sätzen.
- Weitere Grammatik-Halte aus *Hiligaynon Lessons*, soweit noch nicht abgedeckt.
