# Projekt: Hiligaynon-Vokabeltrainer

Persönliche Lern-App für Hiligaynon (Ilonggo), wie es heute im Alltag in Iloilo/Bacolod gesprochen wird.
Nutzer: Nikolas (hat ein Jahr in Iloilo gelebt). Er will nebenbei ausprobieren, wie ein Projekt mit Claude Code
läuft, und muss den Code nicht verstehen. Offene Aufgaben und nächste Schritte stehen in `STAND.md`.

## Arbeitsweise
- Technische Entscheidungen (Architektur, Libraries, Fehlerbehebung) triffst du selbst. Frag nur, wenn es ohne
  ihn nicht weitergeht (Account, Passwort, Datei, die nur er hat).
- Frag ihn bei Inhalten und Vorlieben: Wörter, Stufen, Themen, wie sich Lernen anfühlt, Aussehen.
- Neue Funktionen oder Designs: erst Vorschläge/Entwürfe zeigen (bei zwei klar verschiedenen Wegen beide),
  er wählt, dann bauen. Nicht direkt einbauen.
- Keine technischen Erklärungen, außer er fragt. Am Ende kurz auf Deutsch: was jetzt geht, wie man es ausprobiert.
- Nach jedem funktionierenden Zwischenstand committen (siehe Technik). Auf `main` pushen = live veröffentlichen.
- Sichtbare Änderungen selbst im Browser prüfen (iPhone 390×844 zuerst, dann Desktop 1280×800), Screenshots
  ansehen und korrigieren, bevor du sie ihm zeigst.
- `karte-prototyp/`, `karte-vergleich/` und `strasse-vergleich/` nur lesen, wenn er ausdrücklich danach fragt.

## Wichtigste Regel: Datenqualität
Dein Wissen über Hiligaynon ist unzuverlässig (Verwechslung mit Cebuano/Tagalog).
- Keine Wörter, Übersetzungen oder Sätze aus dem Gedächtnis erfinden; wenn doch nötig: `vertrauen: "niedrig"`.
- Quellen: Motus *Hiligaynon Dictionary* (1971) und *Hiligaynon Lessons* (1971), beide Open Access
  (CC BY-NC-SA 4.0), sowie Wiktionary. Kaufmann (1934) nur zum Gegenprüfen. bohol.ph nie automatisch abgrasen.
  Details: `data/QUELLEN.md`.
- Wörterbuchwörter von 1934/1971 sind oft veraltet; im Alltag oft Englisch/Spanisch mit Affixen ("mag-text").
  Das gehört in `nutzung`/`stattdessen`. Unsichere Fälle markieren, nicht entscheiden.
- Sätze sind noch heikler als Wörter: bevorzugt wörtlich aus den Quellen (`mittel`), selbst gebaute nur nach einfachen
  sicheren Mustern und immer `niedrig`. Lieber kein Satz als ein erfundener.
- Endgültige Prüfung macht ein Muttersprachler im **Prüfmodus** (Link `…/?review`); die Ergebnisdatei arbeitet
  `scripts/pruefung-einarbeiten.mjs` ein.
- Auch Schilder/Texte in Illustrationen: keine erfundenen Hiligaynon-Wörter; englisch/spanisch klingende Namen.

## Technik
- Vite + React 19 + TypeScript, PWA (offline, iPhone-Homescreen), Dexie (IndexedDB) + Dexie Cloud zum
  Abgleich zwischen Geräten (Anmeldung per E-Mail), FSRS über `ts-fsrs`.
- Hosting: GitHub Pages, Repo `nikuehnhua-coder/hiligaynon-trainer`, Deployment per GitHub Action bei Push auf
  `main`. Live: https://nikuehnhua-coder.github.io/hiligaynon-trainer/
- `gh` liegt unter `~/.local/bin/gh` (nicht im PATH).
- Commits immer mit `git -c user.email=356904167+nikuehnhua-coder@users.noreply.github.com commit …`
  (seine Gmail-Adresse nie in Commits oder externe Anfragen).
- `dexie-cloud.json` / `dexie-cloud.key` sind geheim und gitignored: nie committen, nie ausgeben.
  In geteilten Builds außerhalb der App (Artefakte) darf die Dexie-Cloud-URL nicht landen.
- Dev-Server: `.claude/launch.json`, Name `app`, Port 5173. Build: `npm run build` (prüft vorher die Daten
  mit `npm run check-data`).
- Prüfen: `npm run lint`, `npm run test` (Logik), `npm run build && npm run ablauf` (Browser-Abläufe auf iPhone und
  Desktop, ca. 1 Minute, Bilder in `tests/ablauf/bilder/`). Nach größeren Änderungen alle laufen lassen.
- **Tests und Vorschauen sind immer stumm** (Wunsch von Nikolas, 2026-12-24): Klänge und Aussprache dürfen bei automatischen Tests,
  Prüfskripten und Vorschauen nie zu hören sein, in jedem Browser, auch in WebKit und im iPhone-Simulator. Browser in Skripten nur über
  `tests/stumm.mjs` starten, nie direkt aus `playwright` (auch in Wegwerf-Skripten). Dev-Server und `vite preview` schalten sich selbst
  stumm; im Simulator nur deren lokale Adresse öffnen, nicht die veröffentlichte App. Ton prüfen heißt: nur prüfen, ob er ausgelöst
  wird (`window.tonAusgeloest`). In der echten App bleibt der Ton an.
- Eigene Testbrowser nach dem Prüfen beenden, keine im Hintergrund laufen lassen.
- Lerntage: jeder Eintrag speichert seinen Tag selbst (`src/lerntag.ts`, Wechsel um 4 Uhr), damit Zeitzonen
  die Serie nicht zerstören. Nie wieder aus Zeitstempeln berechnen.
- In `useLiveQuery` nie in die Datenbank schreiben. App-Updates laden nie während einer Lektion neu.
- Neue Dateien herunterladen (auch Geodaten) nur nach seinem OK mit Name, Quelle und Größe.
- Der Browser-Bereich der Desktop-App kann keine Service Worker: Offline/PWA nur auf seinem iPhone prüfbar.

## Aufbau der App (live)
- Tabs: **Lernen** (Pfad), **Vokabeln** (Sets), **Wörterbuch**, **Profil** (Statistik, Punkte/Tagesziel/Serie, Abgleich,
  Sicherung als JSON-Export/-Import, Sprache Deutsch/Englisch).
- **Vokabeldaten** in `data/*.json` (1755 Wörter, Stufen 1–5), automatisch geladen, nach Dateiname sortiert.
  Neue Wörter dürfen nie Codeänderungen erfordern. Felder pro Eintrag:
  `id, hil, en, de, wortart, wurzel, affixe, beispiel_hil, beispiel_en, thema, stufe (1–5),
  nutzung ("alltag"|"formell"|"veraltet"|"ersetzt"), stattdessen, quellen[], vertrauen ("hoch"|"mittel"|"niedrig"),
  muttersprachler_geprueft, audio (Pfad, optional), notizen`.
- **Lernpfad** (`src/lernpfad.ts`, `src/pfadbau.ts`): `data/pfad/halte.json` legt fest, welches Wort zu welchem Halt
  gehört (nur anhängen, nie verschieben, sonst wandert der Fortschritt). Lektionen haben 8–10 neue Wörter. Wörter, die
  dort fehlen, bekommen automatisch einen Halt.
- **Sätze** in `data/saetze/linieN.json` (1528): feste `id`, `woerter` (Wort-IDs), `grammatik`, `schwierigkeit`, `quelle`,
  `vertrauen`, `auch` (weitere richtige Fassungen). `check-data` bricht den Build ab, wenn ein Satz etwas nutzt, das an
  seiner Stelle noch nicht bekannt ist. `bringt_bei` in den Grammatik-Dateien: Wörter und Vorsilben, die der Halt lehrt.
- **Ähnliche Wörter** (`data/aehnlich/gruppen.json`, Logik `src/aehnlich.ts`): `art` „gleich“ (beide zählen als richtig, mit Hinweis),
  „nah“ (richtig, wenn es zur deutschen Vorgabe passt, sonst fast richtig), „verschieden“ (nur Vergleich). Erstes Wort der Gruppe kommt
  zuerst; gleich/nah stehen nie zusammen in einer Auswahl und möglichst nicht neu in derselben Lektion. Neue Wörter immer auf Dopplungen
  prüfen (`check-data` gibt Hinweise) und dort eintragen, danach `node scripts/aehnliche-liste.mjs`.
- **Linien/Route** (`src/route.ts`): jede Stufe ist eine Jeepney-Linie, jeder Halt trägt einen echten Ortsnamen.
  1 Iloilo City, 2 Panay & Guimaras, 3 Negros Occidental (Fähre), 4 Capiz,
  5 Nord-Iloilo, 6 Soccsksargen (Flug, noch ohne Wörter).
- **Grammatik-Halte** („Eskwelahan“, `data/grammatik/g*.json`, 21 Stück): Pflichthalte, der Jeepney kommt erst
  nach Abschluss weiter. `nach_halt` = hinter dem n-ten Vokabelhalt der Linie. Erklärkarten kurz, aber nicht
  künstlich verknappt; alle Beispiel- und Übungssätze aus *Hiligaynon Lessons* (Schreibweise modernisiert).
- **Desktop** (ab 900 px): Startseite mit waagrechtem Fahrplan (`Fahrplan.tsx`, Entwurf A, 2026-12-22); eigene Layouts für
  Lektion/Wiederholen, Profil, Wörterbuch; Tastenhinweise
  nur bei Maus/Trackpad. Die iPhone-Ansicht darf sich dadurch nie ändern.
- **Lektionen** (`Lektion.tsx`, `Satzaufgaben.tsx`): drei Phasen – Wörter (Pakete zu 2–3 zeigen und abfragen, dann
  mischen), Lückensätze, ganze Sätze. Nur Deutsch/Englisch → Hiligaynon. Einziger Schalter: Multiple Choice oder Tippen
  (wird gemerkt); der Schalter darf nie wegfallen. Tippen ist tolerant (Akzente, e/i, o/u), bei Sätzen wird gezeigt,
  welche Wörter falsch waren. Bei Übersetzungen steht der deutsche Satz immer groß oben mit Auftrag (`Vorgabe.tsx`), das Hiligaynon darunter.
  Falsche Antworten kommen am Ende noch einmal. „Weiß ich nicht“ (Esc) zählt als falsch.
- **Tab Vokabeln** (`VokabelTab.tsx`, `sets.ts`): „Fällig heute“, „Meine schweren Wörter“, Sets nach Linie/Thema/Stufe mit
  Karteikarten, Lernen (FSRS), Test und Zuordnen. Hier bleiben beide Richtungen wählbar.
- **Lektionsende**: Sonne geht über dem Meer auf und füllt den ganzen oberen Bildschirmteil (`Sonne.tsx`, Stil der Straßen-Szene, von ihm
  gewählt); Strahlen klappen als Fächer auf. Inhalt (Sonne, Inseln, Meer, Boot) beibehalten.
- **Einstufungstest** pro Linie; geschaffte Halte werden gutgeschrieben.
- **Audio**: Aufnahmen in `public/audio/*.m4a` (ca. 50), Feld `audio` im Wort. Browser-TTS gibt es nicht.
- **Lernen-Tab = Straßen-Ansicht** (`Strassenpfad.tsx`, Szene im neuen Stil in `src/strasse/neu/`, wird getrennt nachgeladen):
  oben die Szene der gewählten Linie (nur rund um den gezeigten Halt gezeichnet, sonst zu zäh), darunter
  Linienauswahl, Infos zum Halt (Blättern ‹ ›, Schilder antippbar), Wiederholen-Karte, Statusleiste,
  Einstufungstest. „Lektion starten“ öffnet das bisherige Halt-Blatt mit den Abfrage-Schaltern.
  Nach einer geschafften Lektion fährt der Jeepney zum nächsten Halt. Der alte senkrechte Pfad (`Pfad.tsx`,
  `Landschaft.tsx`) ist nicht mehr eingebunden; `Pfad.tsx` liefert noch Halt-Blatt und Grammatik-Blatt.

## Prototypen (nicht live)
- **Straßen-Ansicht** `strasse-prototyp/`: Testseite ohne Datenbank, Bilder aus `src/strasse/`. Aufruf:
  http://localhost:5173/strasse-prototyp/?halt=Jaro. `testversion/` baut sie zum Teilen (Sync-Adresse darf
  nicht hinein; nach dem Bauen prüfen).
- **Neuer Stil** `strasse-prototyp/neu/` (live seit 2026-12-23): Testseite mit wählbarer Tageszeit, http://localhost:5173/strasse-prototyp/neu/
  (`?linie=&halt=&still=&zeit=&nur=1`). Dieselbe Szene wie in der App, Aufbau in `STAND.md`. Name des Wahrzeichens in `wahrzeichen-namen.ts`. Neue Station: Eintrag in `ortN.tsx`,
  Wahrzeichen in `wzN.tsx`. Jede Station braucht eigene Nachbarn und eine eigene Uferszene, nichts kopieren. Masten und Bäume stehen vor den
  Häusern, nie in Lücken. Nach jeder Änderung `node tests/szene/luecken.mjs` und `verkehr.mjs` (Server 5173; anderer Port: `URL_SZENE`); Gegenstände vorn
  brauchen `data-ding`. Geschichten vorn in `geschichten.tsx`, Fahrzeuge: http://localhost:5173/katalog/fahrzeuge/. Schrift am Wahrzeichen nicht tiefer als y ≈ -45, sonst verdeckt sie der Jeepney. Übersicht: `abnahme/`.
- **Gebäude-Katalog** `katalog/`: http://localhost:5173/katalog/ (nur Dev-Modus). Jedes Gebäude groß und in Szenengröße, mit
  Graustufen-Schalter. Neue Gebäude immer nach `STIL.md` bauen und hier zuerst prüfen; neue nie durch `weich` schicken.
  Neue Gebäude liegen in `src/strasse/bauten/`, Bauteile (Schatten, Fenster, Pflanzen …) in `teile.tsx`.
- **Entwürfe Desktop-Startseite** `strasse-prototyp/entwuerfe/?layout=a|b`: A ist eingebaut, B bleibt zum Vergleich.
- **Karte** `karte-prototyp/`: zoombare 2.5D-Karte Iloilo/Guimaras. **Auf Eis seit 2026-12-18** (nicht verworfen).
  Falls er sie wieder aufnimmt: Geodaten (Flüsse, Straßen, Küsten) nie verändern; Platzierung in festen
  Ebenen mit Prüffunktion (`pruefung.ts`, Ziel 0 Verstöße); Stil Kurzgesagt-artig und kräftig (Ausnahme von
  „matt“).

## Straßen-Ansicht: Entscheidungen
- Layout Variante A: Szene oben als Bühne, Lektionsinfo darunter. Gerader Übergang zum Infobereich, keine Welle.
- Ebenen mit Parallax: Himmel → Berge → Hinterland → blasse zweite Häuserreihe → vordere Häuserzeile mit
  Wahrzeichen → Straße mit Jeepney, Haltestellen, Strommasten → unterer Rand → dunkle Pflanzen vorn.
- Nachbarhalte an den Bildrändern angeschnitten; gesperrte grau. Startschild nur am Linienanfang.
- **Jeepney bewusst so groß**: Hauptfigur, steht im Mittelpunkt. Alles andere untereinander stimmig (Haus <
  Kirche/Mall; Menschen, Tricycles, Bäume, Masten, Schilder passend). Das **Wahrzeichen ist klar das größte
  und wichtigste Gebäude** der Szene.
- **Küste nur an echten Küstenorten** (Strand, Meer, Bangka). Sonst unten Straßenrand: Rinne, Bürgersteig,
  Bordstein, Gras, Zaun/Mäuerchen, Verkehrsschilder. Feld `ufer` in `orte.json`: `"kai"` (Hafen: City Proper,
  Lapuz, Bacolod, Cadiz, San Carlos, General Santos), `"fluss"` (Mandurriao, Bago, Dao), sonst Strand.
  Zone, Küste und fester Zufallswert pro Ort stehen in `src/strasse/orte.json` (nach echter Geografie;
  unsichere Fälle haben ein Feld `unsicher`; er hat die Küsten-Entscheidungen bestätigt).
- **Wasser und Boote nur unten im Vordergrund, nie hinter den Gebäuden.** Bei Meeres-Motiven steht der
  Landteil in der Häuserzeile (`wz-linie*.tsx`), der Wasserteil vorn (`vorne.tsx`: Frachter, Fähre, Roca
  Encantada, Sandbank, Mangrovensteg …; `tiefe` senkt dort die Kamera). Ausnahme: Wasserfall in Sigma, Brunnen.
- **Boote** (`boote.tsx`): am Kai 1–2 Kutter; Bangka (schmaler Rumpf, Ausleger auf beiden Seiten, bunt) nur in
  Vorort/Provinz, **nie in der Großstadt**.
- **Straßenabnutzung dezent** (nah an der Asphaltfarbe, weiche Kanten) und durchgehend bis über die Ränder;
  Risse an Gebäuden bleiben deutlich.
- Zonen: **Stadt** dicht, mehrstöckig; **Vorort** 1–2 Stockwerke, Gärten, Lücken; **Provinz** viele Lücken,
  Nipa-/Bahay-Kubo-Hütten, Bambus, Reisfelder, Carabao, kleine Kapelle, vereinzelt Sari-Sari-Stores.
- Bebauung aus einem Baukasten (`gebaeude.tsx`, `strassenzug.ts`): pro Halt aus Zone + Küste + Wahrzeichen +
  festem Zufallswert. Jeder Halt sieht anders aus, aber jedes Mal gleich. **Benachbarte Gebäude wiederholen
  sich nie.** Wünsche pro Ort (bestimmte Läden neben dem Wahrzeichen) in `szenen.ts`.
- Typische Details: Sari-Sari, Carinderia, Botika, Pfandhaus, Bahay na Bato, Tricycles mit Wartehäuschen,
  Basketballkorb, Wäsche, Fiesta-Wimpel, Hunde, Leute auf Bänken.
- **Keine echten Marken oder Logos** (keine echte Mall, keine Fast-Food-Kette); erfundene, typisch klingende Namen.
- Stil nach seinen Referenzbildern: flach, Kurzgesagt-artig, hohe Detaildichte und viele Objekte, weiche
  Formen. Wahrzeichen dürfen frei gestaltet sein (ihm sagen, wenn kein echtes Vorbild).
- **Farben (Runde 5): satt statt pastell**, Ausnahme von „matt“ wie bei der Karte. Feste Palette in
  `farben.ts` (8 Familien je licht/grund/schatten, Schatten dunkler und gesättigter, nie grau); keine neuen
  Einzelfarben, sondern Palette nutzen. Wände bewusst im Wechsel warm/kühl/ruhig (`faerben`), Rot nur als
  Akzent. Er hat die gedeckt-satte Variante gewählt (näher an den App-Farben).
- **Licht von oben rechts** (Sonne): rechte Seitenflächen und Flanken hell, links Schattenkante.
- **Helligkeitsebenen**: Himmel/Berge hell und kühl, hintere Reihe dunstige Silhouette, vordere Zeile am
  sattesten, Straße ruhig, Vordergrund dunkler. Prüfen mit Graustufen-Screenshot.
- **Aufgeräumt**: Detailhierarchie (`detailsVerteilen`: nah am Halt reich, zum Rand ruhig, nie alle Extras
  an einer Fassade); Schrift unter ~6 Einheiten wird zum Symbol; wenige Masten, zwei Leitungen, eine
  Wimpelkette pro Fiesta-Halt; Haltestellenschild nie vor Wahrzeichen oder Mall.
- Jeepney `JEEP_GROESSE = 0.85`; Tuckern dezent und gleichmäßig (zeitbasiert, keine Sprünge).
- **Abnutzung** (`abnutzung.tsx`) **an allen Halten** (er mag sie): Stärke pro Ort `patina` (0–1) in
  `orte.json`, sonst `PATINA_STANDARD` (`szenen.ts`, 1). Etwa jedes vierte Gebäude und die Mall bleiben gepflegt. Wahrzeichen nur Patina (gepflegt, aber alt): Bereich `patina` oder eigenes Bild `alt`
  im Register; nur Bauwerke bekommen Patina (`patina: true`), Natur/Boote/Märkte nicht, Menschen sind
  ausgespart. Risse deutlich sichtbar (dunkle Fuge, feine helle Kante),
  Laufspuren und Risse **nie über Fenster, Glas, Türen, Schilder** (Hindernisse bzw. Farbfilter-Maske).
- **Vertiefter Stil** für Stein-, Ziegel- und Altbauten: Öffnungen als Nischen mit Schattenseite, Pilaster und
  Gesimse mit Licht-/Schattenkante, Material angedeutet, aber ruhig (Teile in `wz-teile.tsx`).
- **Fahrt** ca. 3–4 s, gemütlich und theatralisch (Wippen, Ruckler, Nachfedern); Auspuff sichtbar, Rauch aus
  `abgas.tsx` (dicht beim Anfahren, wenig beim Rollen, im Stand nur selten ein Wölkchen).
- Berge: gestaffelte Ketten mit echten Graten, hintere heller und blauer. Szene reicht über den Bildrand
  (Gummiband), `RAND_OBEN_PX`/`RAND_SEITE_PX` in `Szene.tsx`.
- Wahrzeichen: alle Orte der Linien 1–5 haben eins (2026-12-22). Register in `wahrzeichen.tsx`, Bilder in
  `wz-linie1.tsx` … `wz-linie5.tsx`, gemeinsame Teile (Kirchenfassade, Turm, Container) in `wz-teile.tsx`.
  Motive nach den alten Wahrzeichen im Lernpfad (`src/Landschaft.tsx`). Hohe Teile rechts von x ≈ -100, damit
  das Haltestellenschild nichts verdeckt. Sipalay hat Abendhimmel (`ABENDHALTE` in `Szene.tsx`).
  Neuer Ort: Eintrag in `orte.json`, Bild in einer `wz-linie*.tsx`, optional Wünsche in `szenen.ts`.

## Design-Vorlieben (gelten für die ganze App)
- Eigenes Design, kein Duolingo-Klon. Lektionen mit 8–10 neuen Wörtern und Sätzen (seit 2026-12-22; vorher ~14).
- Grundfarbe dunkles Türkis (#0f5257 / #1b7a7f). Akzente matt: Weinrot #9b2f3a, Blau #3b5b8c, Ocker #dfae3d.
  Keine grellen Flaggenfarben, keine gemusterten Hintergründe, keine bunten Streifen auf UI-Leisten.
- Lebendigkeit durch Illustrationen und sanfte Animationen im Stil des Jeepneys (flach, matt, mintfarbene
  Fenster, dunkle Zierleisten, gelb-weinrote Streifen, leichte 2.5D-Tiefe), nicht durch bunte UI.
- Keine Emojis in der Oberfläche; eigene Symbole.
- „Bewegung reduzieren“ des Systems wird überall beachtet.
