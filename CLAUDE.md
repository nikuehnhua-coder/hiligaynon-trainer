# Projekt: Hiligaynon-Vokabeltrainer

Persönliche Lern-App für Hiligaynon (Ilonggo), wie es heute im Alltag in Iloilo/Bacolod gesprochen wird.
Nutzer: Nikolas (hat ein Jahr in Iloilo gelebt). Er will nebenbei ausprobieren, wie ein Projekt mit Claude Code
läuft, und muss den Code nicht verstehen.

| Datei | Inhalt |
|---|---|
| `STAND.md` | aktueller Stand, nächste Schritte, Offenes: zuerst lesen |
| `AUFTRAG-*.md` | nur der laufende Auftrag als Checkliste; erledigte liegen in `auftraege-archiv/` |
| `AUFBAU.md` | wie App, Szene und Testseiten gebaut sind: vor Codeänderungen den passenden Abschnitt lesen |
| `PRUEFEN.md` | Simulator und Prüfskripte |
| `STIL.md` | Zeichenregeln der Szene |
| `FRAGEN.md`, `MAENGEL.md`, `VORSCHLAEGE.md` | Fragen an ihn, offene Mängel, Ideen |
| `*-ARCHIV.md` | altes Protokoll, nur bei Bedarf |

## Arbeitsweise
- Technische Entscheidungen (Architektur, Libraries, Fehlerbehebung) triffst du selbst. Frag nur, wenn es ohne
  ihn nicht weitergeht (Account, Passwort, Datei, die nur er hat).
- Frag ihn bei Inhalten und Vorlieben: Wörter, Stufen, Themen, wie sich Lernen anfühlt, Aussehen.
- Neue Funktionen oder Designs: erst Vorschläge/Entwürfe zeigen (bei zwei klar verschiedenen Wegen beide),
  er wählt, dann bauen. Nicht direkt einbauen.
- Keine technischen Erklärungen, außer er fragt. Am Ende kurz auf Deutsch: was jetzt geht, wie man es ausprobiert.
- Nach jedem funktionierenden Zwischenstand committen (siehe Technik). Auf `main` pushen = live veröffentlichen.
- **Nach jedem größeren Auftrag alle MD-Dateien unaufgefordert aktualisieren** (Regel von Nikolas, 2026-12-24), sodass nach einem /clear ohne Nachfragen
  weitergearbeitet werden kann. Veraltetes ersetzen oder kürzen, nicht nur anhängen. `CLAUDE.md` bleibt kurz und enthält nur dauerhafte Regeln, der aktuelle
  Stand gehört in `STAND.md`, altes Protokoll in `STAND-ARCHIV.md` (Szene: `MAENGEL-ARCHIV.md`).
- **Jeden größeren Auftrag mit diesem Satz beenden:** „Alles gesichert, Notizen aktuell, du kannst jetzt clear machen.“ Nur, wenn es wirklich stimmt
  (committet, veröffentlicht, Notizen fertig). Ist noch etwas offen, das stattdessen nennen.
- Sichtbare Änderungen selbst im Browser prüfen (iPhone 390×844 zuerst, dann Desktop 1280×800), Screenshots
  ansehen und korrigieren, bevor du sie ihm zeigst.
- **So viel prüfen, wie nötig ist, nicht mehr** (Regel von Nikolas, 2026-12-25; er fand, das Prüfen dauert oft länger als das Bauen):
  - Reine Zeichnungen: nur die geänderten Halte und ihre Nachbarn, einmal am Handy und am Desktop, tags und nachts, dazu die schnellen Tests.
  - Das volle Programm (Update-Weg, Abgleich, Simulator, alle Abläufe, Tempo) nur, wenn Lernstand, Daten, Start, Scrollen, Fahrt oder Wischen betroffen sind.
  - Ein Prüfer ohne Vorwissen nur bei wirklich Neuem und nur eine Runde.
- Erledigte `AUFTRAG-*.md` nach `auftraege-archiv/` verschieben. Vor einem Auftrag lesen: `STAND.md`, dann nur die Abschnitte von `AUFBAU.md` und `PRUEFEN.md`, um die es geht.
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
- Endgültige Prüfung macht eine Muttersprachlerin im **Prüfmodus** (Link `…/?review`), dort spricht sie auch ein. Schreibt er **„Arbeite die Dateien ein“**, liegen ihre Dateien in `audio-eingang/`:
  Ablauf in `PRUEFEN.md`, ohne Rückfrage bis zum Veröffentlichen. Ihr Name und Rohdateien kommen nie ins Repo, es ist öffentlich. Kennungen (`id`) von Wörtern, Sätzen
  und Grammatik nie ändern oder neu vergeben: Daran hängen ihre Antworten.
- `data/pfad/halte.json` nur anhängen, nie verschieben, sonst wandert der Lernfortschritt. Neue Wörter auf Dopplungen prüfen und in `data/aehnlich/gruppen.json`
  eintragen. Neue Wörter dürfen nie Codeänderungen erfordern (Felder: `AUFBAU.md`).
- Ton nur aus echten Aufnahmen einzelner Wörter und Sätze, nie Computerstimme, nie lange Aufnahmen zerschneiden, die alten Rohaufnahmen nie mehr benutzen.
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
  Desktop, ca. 1 Minute, Bilder in `tests/ablauf/bilder/`). Wann was nötig ist: „So viel prüfen, wie nötig ist“.
- **Tests und Vorschauen sind immer stumm** (Wunsch von Nikolas, 2026-12-24): Klänge und Aussprache dürfen bei automatischen Tests,
  Prüfskripten und Vorschauen nie zu hören sein, in jedem Browser, auch in WebKit und im iPhone-Simulator. Browser in Skripten nur über
  `tests/stumm.mjs` starten, nie direkt aus `playwright` (auch in Wegwerf-Skripten). Dev-Server und `vite preview` schalten sich selbst
  stumm; im Simulator nur deren lokale Adresse öffnen, nicht die veröffentlichte App. Ton prüfen heißt: nur prüfen, ob er ausgelöst
  wird (`window.tonAusgeloest`). In der echten App bleibt der Ton an.
- Eigene Testbrowser nach dem Prüfen beenden, keine im Hintergrund laufen lassen.
- **Änderungen an Aufbau, Scrollen oder Bedienung der Handy-Ansicht auch im iPhone-Simulator prüfen**, in Safari und als App vom Homescreen (reine Zeichnungen nicht).
  Der Simulator belegt nicht, ob etwas auf dem echten iPhone flüssig läuft. Der Mac hat 8 GB: nur ein Simulator zugleich, nichts Schweres daneben.
- **Wie geprüft wird** (Simulator-Helfer, Skripte für Szene und Intro, was allein laufen muss): `PRUEFEN.md`, vor dem Prüfen lesen.
- Lerntage: jeder Eintrag speichert seinen Tag selbst (`src/lerntag.ts`, Wechsel um 4 Uhr), damit Zeitzonen
  die Serie nicht zerstören. Nie wieder aus Zeitstempeln berechnen.
- In `useLiveQuery` nie in die Datenbank schreiben. App-Updates laden nie während einer Lektion neu.
- Neue Dateien herunterladen (auch Geodaten) nur nach seinem OK mit Name, Quelle und Größe.
- Der Browser-Bereich der Desktop-App kann keine Service Worker: Homescreen-App und Offline im Simulator oder auf seinem iPhone prüfen.
- **App vom iPhone-Homescreen löschen löscht dort den Lernstand** (im Simulator nachgestellt). Ihn nie dazu auffordern, ohne vorher Abgleich
  („Abgeglichen“ oben im Profil) und Sicherungsdatei zu nennen. Ein neues Icon übernimmt iOS nur beim Neu-Hinzufügen.

## Straßen-Szene: Entscheidungen von Nikolas
- Layout Variante A: Szene oben als Bühne, Lektionsinfo darunter. Gerader Übergang zum Infobereich, keine Welle.
- Ebenen mit Parallax: Himmel → Berge → Hinterland → blasse zweite Häuserreihe → vordere Häuserzeile mit
  Wahrzeichen → Straße mit Jeepney, Haltestellen, Strommasten → unterer Rand → dunkle Pflanzen vorn.
- Gesperrte Nachbarhalte grau. Startschild nur am Linienanfang.
- **Linie und Niveau sind zweierlei** (Tabelle in `AUFBAU.md`): Orte umstellen nur in `src/linien.ts`; Themen, Wörter und Kennungen bleiben, wie sie sind.
- **Jeepney bewusst so groß**: Hauptfigur, steht im Mittelpunkt. Alles andere untereinander stimmig (Haus <
  Kirche/Mall; Menschen, Tricycles, Bäume, Masten, Schilder passend). Das **Wahrzeichen ist klar das größte
  und wichtigste Gebäude** der Szene. Schrift am Wahrzeichen nicht tiefer als y ≈ -45, sonst verdeckt sie der Jeepney.
- **Küste nur an echten Küstenorten.** Sonst unten Straßenrand mit Wiese, Feld, Park oder Teich. Feld `ufer` in `orte.json`: `"kai"`
  (Hafen) oder `"fluss"`, sonst Strand. Er hat die Küsten-Entscheidungen bestätigt; unsichere Fälle haben ein Feld `unsicher`.
- **Wasser und Boote nur unten im Vordergrund, nie hinter den Gebäuden.** Ausnahmen: Wasserfälle in Kabankalan, Brunnen,
  Teiche in der Häuserzeile und die Bucht mit der Insel in Concepcion (von ihm bestellt). Bangka **nie in der Großstadt**.
- Zonen: **Stadt** dicht, mehrstöckig; **Vorort** 1–2 Stockwerke, Gärten, Lücken; **Provinz** viele Lücken,
  Nipa-/Bahay-Kubo-Hütten, Bambus, Reisfelder, Carabao, kleine Kapelle, vereinzelt Sari-Sari-Stores.
- Jeder Halt sieht anders aus, aber jedes Mal gleich. **Benachbarte Gebäude wiederholen sich nie**; jede Station hat eigene Nachbarn und
  eine eigene Uferszene, nichts kopieren. Ein Laden oder eine Feldszene höchstens einmal pro Linie. Masten und Bäume stehen vor den Häusern, nie in Lücken.
- **Nichts Wichtiges verdecken**: Zebrastreifen, Haltestelle, Jeepney und Übergänge am Ufer bleiben frei. Hinter dem Wartehäuschen keine Schrift.
- **Alles hat Grund und Ziel**: Jedes Ding steht auf etwas, Wege kommen irgendwo an, nichts endet abrupt.
- Typische Details: Sari-Sari, Carinderia, Botika, Pfandhaus, Bahay na Bato, Tricycles mit Wartehäuschen,
  Basketballkorb, Wäsche, Fiesta-Wimpel, Hunde, Leute auf Bänken.
- **Keine echten Marken oder Logos** (keine echte Mall, keine Fast-Food-Kette); erfundene, typisch klingende Namen.
- Stil nach seinen Referenzbildern: flach, Kurzgesagt-artig, hohe Detaildichte und viele Objekte, weiche
  Formen. Detaildichte nicht wieder verringern. Wahrzeichen dürfen frei gestaltet sein (ihm sagen, wenn kein echtes Vorbild).
- **Farben: satt statt pastell**, Ausnahme von „matt“ wie bei der Karte. Feste Palette in `src/strasse/farben.ts` (8 Familien je
  licht/grund/schatten, Schatten dunkler und gesättigter, nie grau); keine neuen Einzelfarben. Wände im Wechsel warm/kühl/ruhig, Rot nur als Akzent.
- **Licht von oben rechts** (Sonne): rechte Flächen hell, links Schattenkante; morgens und abends lange Schatten.
- **Helligkeitsebenen**: Himmel/Berge hell und kühl, hintere Reihe dunstige Silhouette, vordere Zeile am
  sattesten, Straße ruhig, Vordergrund dunkler. Prüfen mit Graustufen-Screenshot.
- **Aufgeräumt**: nah am Halt reich, zum Rand ruhig, nie alle Extras an einer Fassade; Schrift unter ~6 Einheiten wird zum
  Symbol; wenige Masten; eine Wimpelkette pro Fiesta-Halt.
- **Gebrauchsspuren an Gebäuden** mag er deutlich (nie über Fenster, Türen, Schilder), an der **Straße dezent**; ein Teil der Gebäude bleibt gepflegt.
- **Nachts** andere Szenen als am Tag, alles im selben Nachtlicht, jede Szene mit eigener Lichtquelle. Sipalay hat immer Abendhimmel.
- **Kanlaon und große Bergkette nur dort, wo man sie wirklich sieht**, der Gipfel immer frei; keine „spitzen Hüte“, keine Reisterrassen in der Häuserzeile.
- **Fotos als Vorlage** (`referenzen/fotos/`) kommen nie in die App und nie ins Repo; Quellen in `referenzen/QUELLEN.md`.
- **Fahrt** ca. 3–4 s, gemütlich und theatralisch (Wippen, Ruckler, Nachfedern), Tuckern dezent und gleichmäßig, sichtbarer Auspuffrauch.
- Wird die Szene zu schwer: vorrendern und zwischenspeichern statt Details streichen.

## Design-Vorlieben (gelten für die ganze App)
- Eigenes Design, kein Duolingo-Klon. Lektionen mit 8–10 neuen Wörtern und Sätzen (seit 2026-12-22; vorher ~14).
- Grundfarbe dunkles Türkis (#0f5257 / #1b7a7f). Akzente matt: Weinrot #9b2f3a, Blau #3b5b8c, Ocker #dfae3d.
  Keine grellen Flaggenfarben, keine gemusterten Hintergründe, keine bunten Streifen auf UI-Leisten.
- Lebendigkeit durch Illustrationen und sanfte Animationen im Stil des Jeepneys (flach, matt, mintfarbene
  Fenster, dunkle Zierleisten, gelb-weinrote Streifen, leichte 2.5D-Tiefe), nicht durch bunte UI.
- **Logo** (von ihm abgesegnet, 2026-12-25): halb untergegangene Sonne mit Dreierstrahlen, orange-rote Ringe, Meer in Türkis, Lichter genau auf den Wellenkämmen. Nur auf seinen Wunsch ändern.
- Keine Emojis in der Oberfläche; eigene Symbole.
- „Bewegung reduzieren“ des Systems wird überall beachtet.
