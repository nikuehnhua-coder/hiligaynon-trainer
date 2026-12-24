# Projekt: Hiligaynon-Vokabeltrainer

Persönliche Lern-App für Hiligaynon (Ilonggo), wie es heute im Alltag in Iloilo/Bacolod gesprochen wird.
Nutzer: Nikolas (hat ein Jahr in Iloilo gelebt). Er will nebenbei ausprobieren, wie ein Projekt mit Claude Code
läuft, und muss den Code nicht verstehen. Offene Aufgaben und nächste Schritte stehen in `STAND.md`, der laufende Auftrag als Checkliste in `AUFTRAG.md`.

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
- **Änderungen an der Handy-Ansicht immer auch im iPhone-Simulator prüfen** (Wunsch von Nikolas, 2026-12-24), in Safari und als App vom
  Homescreen: beide verhalten sich bei Uhrleiste, Tastatur und Höhe verschieden und haben getrennte Lernstände. Gerät „iPhone 17“, erst `npm run build`, dann Server
  `simulator` aus `.claude/launch.json` (http://localhost:4185/, stumm, nicht anmelden). Es läuft immer nur eine Vorschau: vor `npm run ablauf` beenden.
  Helfer in `tests/simulator/`: `fern.mjs '<JavaScript>'` führt etwas in der sichtbaren App aus, `fern.mjs @tests/simulator/lektion.js 60 10` löst Aufgaben der
  offenen Lektion, ebenso `@…/starten.js` (Lektion öffnen) und `@…/frisch.js` (nach einem Build die neue Fassung holen); `rundgang.mjs <Geräte-ID> bogen.png` fährt 17 Stationen ab und fotografiert sie; `film.mjs` macht aus einer Aufnahme (`xcrun simctl io booted recordVideo`) einen Bilderbogen. Der Simulator rechnet mit der
  Leistung des Macs: **ob etwas auf dem echten iPhone flüssig läuft, belegt er nicht.**
  Der Mac hat 8 GB: nur ein Simulator zugleich und nichts Schweres daneben, sonst dauert alles Minuten und Tests scheitern an der Zeit.
  Stolperstellen: Beide Apps dort haben nur Teststände (dürfen weg). `fern.mjs` erreicht nur die App, die gerade zu sehen ist. Zum Homescreen-App-Beenden
  `xcrun simctl terminate booted com.apple.webapp`. Nach dem Drehen gelten Tippkoordinaten quer, bis neu gestartet wird: vorher ein Bildschirmfoto.
  Geräte: „iPhone 17“, klein „iPhone 17e“, groß „iPhone 18 Pro Max“ (alle freigegeben). Verweigert die Steuerung ein Gerät, ihn um die Freigabe im
  Simulator-Bereich bitten und das Gerät auch nicht über Skripte steuern. Tippen auf Safari- und Homescreen-Knöpfe braucht `duration: 0.12`, danach einige Sekunden warten.
  Neu anlegen in Safari: Seitenmenü links in der Adressleiste → Teilen → Mehr anzeigen → Zum Home-Bildschirm. Intro erneut zeigen:
  `sessionStorage.removeItem('intro')` und neu laden.
- **Szene prüfen** (Dev-Server muss laufen, Skripte in `tests/szene/`, lange Läufe mit `caffeinate -i` davor):
  `luecken.mjs [linien] [--groesse=1208x330,iPhone,110%]` (Löcher, harte Kanten, leerer Vordergrund, Schwebendes), `naehte.mjs [linien]`,
  `start.mjs` (Startknopf ohne Scrollen ab 1200×580), `verkehr.mjs`, `tempo.mjs 1:0` (Linie:Halt, gebremster Prozessor), `foto.mjs` (Bilder
  nach Liste), `bogen.mjs` (mehrere Bilder auf einen Bogen), `gipfel.mjs` (ist der Kanlaon frei zu sehen?), `boote.mjs` (Boote als Bildfolge), `folge.mjs` (Intro samt Übergang als Bildfolge),
  `intro-tempo.mjs` (Intro bei gebremstem Prozessor, nach `npm run build`). `luecken` und `naehte` dürfen zu zweit laufen (Linien aufteilen); `verkehr`, `tempo`, `npm run test` und `npm run ablauf` immer ganz allein (sonst Zeitüberschreitungen).
  `luecken` über alle Linien dauert zu zweit rund 10 Minuten: im Hintergrund starten.
  Linien durch Leerzeichen trennen (`luecken.mjs 1 2`), nicht durch Kommas. Bilder ohne Jeepney: `"ohne":["jeep"]` in der Liste für `foto.mjs`. Während ein
  Prüfskript läuft, keine Quelldateien ändern und keine Bilder aufnehmen, sonst lädt die Szene neu oder läuft in Zeitüberschreitungen.
- Lerntage: jeder Eintrag speichert seinen Tag selbst (`src/lerntag.ts`, Wechsel um 4 Uhr), damit Zeitzonen
  die Serie nicht zerstören. Nie wieder aus Zeitstempeln berechnen.
- In `useLiveQuery` nie in die Datenbank schreiben. App-Updates laden nie während einer Lektion neu.
- Neue Dateien herunterladen (auch Geodaten) nur nach seinem OK mit Name, Quelle und Größe.
- Der Browser-Bereich der Desktop-App kann keine Service Worker: Homescreen-App und Offline im Simulator oder auf seinem iPhone prüfen.
- **App vom iPhone-Homescreen löschen löscht dort den Lernstand** (im Simulator nachgestellt). Ihn nie dazu auffordern, ohne vorher Abgleich
  („Abgeglichen“ im Profil) und Sicherungsdatei zu nennen. Ein neues Icon übernimmt iOS nur beim Neu-Hinzufügen.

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
- **Start und Intro** (`src/start.ts`, `src/intro/`): Tropfenstrudel wird zur Sonne, dann der Name (3,9 s); danach wandert die Sonne in 1 s an ihren Platz in der Szene,
  nachts wird sie zum Mond. Einmal je Öffnen, Antippen oder Taste überspringt, nicht nach Updates und nicht im Prüfmodus. Die App lädt dahinter, sobald der Zeichner
  läuft; braucht sie länger, lebt das Standbild weiter. Brücke zwischen Intro und Szene: `buehne.ts` (`buehneMelden` sagt, wo Sonne und Horizont sind; `nachIntro` ist der
  Anschluss für eine spätere Kamerafahrt). Zwei Fassungen in `zeichner.ts`, eingebaut ist `FASSUNG`. `#intro` und sein Grundstil stehen in `index.html`, Stile laden erst danach (sonst weißer Blitz).
  Tests überspringen das Intro, außer mit `newContext({ mitIntro: true })`.
- **Nie hängen bleiben**: Kommt die Szene nicht (Datei fehlt, Zeichenfehler, länger als 7 s), parkt der Jeepney in einer einfachen Ansicht (`laden.tsx`, `SzenenGrenze` in
  `Strassenpfad.tsx`) und man kann weiterlernen. Kommt die ganze App nicht, zeigt `notausgang.ts` einen Knopf zum Neuladen. Test: `tests/ablauf/notfall.mjs`.
- **Logo** „Sonne über Meer“ (`logo/varianten.ts`, Auswahl `GEWAEHLT`): `node scripts/icons.mjs` schreibt alle Icons und Startbilder.
  Sonne von Logo, Intro und Lektionsende kommt aus `src/intro/sonnenform.ts`.
- **Einstufungstest** pro Linie; geschaffte Halte werden gutgeschrieben.
- **Audio**: Aufnahmen in `public/audio/*.m4a` (ca. 50), Feld `audio` im Wort. Browser-TTS gibt es nicht.
- **Lernen-Tab = Straßen-Ansicht** (`Strassenpfad.tsx`, Szene in `src/strasse/neu/`, wird getrennt nachgeladen):
  oben die Szene der gewählten Linie (nur rund um den gezeigten Halt gezeichnet, sonst zu zäh), darunter
  Linienauswahl, Infos zum Halt (Blättern ‹ ›, Schilder antippbar), Wiederholen-Karte, Statusleiste,
  Einstufungstest. „Lektion starten“ öffnet das bisherige Halt-Blatt mit den Abfrage-Schaltern.
  Nach einer geschafften Lektion fährt der Jeepney zum nächsten Halt. Der alte senkrechte Pfad (`Pfad.tsx`,
  `Landschaft.tsx`) ist nicht mehr eingebunden; `Pfad.tsx` liefert noch Halt-Blatt und Grammatik-Blatt.

## Testseiten und Prototypen (nicht live)
- **Szene** `strasse-prototyp/neu/`: http://localhost:5173/strasse-prototyp/neu/ zeigt dieselbe Szene wie die App.
  `?linie=&halt=&still=&zeit=&nur=1`: `still` = Nummer der Station ab 0, 1.5 = Mitte der Strecke; `zeit` = Stunde.
  `?wz=…&zoom=3` zeigt ein Wahrzeichen ohne Jeepney, `?bogen=…&zoom=2` Einzelteile.
- **Katalog** http://localhost:5173/katalog/ (Gebäude, mit Graustufen-Schalter) und `/katalog/fahrzeuge/`. Nur im Dev-Modus.
- **Übersicht aller Stationen** `abnahme/` (Bilder nur lokal, neu mit `node abnahme/aufnehmen.mjs`).
- `strasse-prototyp/` (ohne `neu/`) ist die alte Szene; `testversion/` baut sie zum Teilen (die Sync-Adresse darf nicht hinein, danach prüfen).
- **Entwürfe Desktop-Startseite** `strasse-prototyp/entwuerfe/?layout=a|b`: A ist eingebaut, B bleibt zum Vergleich.
- **Logo und Intro** http://localhost:5173/logo/: beide Intro-Fassungen mit Übergang (nochmal, halbe Geschwindigkeit, Tageszeit, Handy/Desktop), die Sonne dreimal
  nebeneinander, drei Logo-Entwürfe. Einzeln: `/logo/probe.html?fassung=strudel|quelle&zeit=21&tempo=0.5`.
- **Karte** `karte-prototyp/`: zoombare 2.5D-Karte Iloilo/Guimaras. **Auf Eis seit 2026-12-18** (nicht verworfen).
  Falls er sie wieder aufnimmt: Geodaten (Flüsse, Straßen, Küsten) nie verändern; Platzierung in festen
  Ebenen mit Prüffunktion (`pruefung.ts`, Ziel 0 Verstöße); Stil Kurzgesagt-artig und kräftig (Ausnahme von
  „matt“).

## Straßen-Szene: Aufbau (`src/strasse/neu/`)
- **Station** = Eintrag in `ort1.tsx` … `ort5.tsx` (Felder in `stationen.tsx`: Wahrzeichen, Nachbarn, Platz, Weg, Motiv, Vordergrund).
  Zone, Küste und Zufallswert pro Ort stehen in `src/strasse/orte.json`, der Name des Wahrzeichens in `wahrzeichen-namen.ts`.
  Schulen: `schulen.tsx`, `schulen2.tsx`. Wahrzeichen: `wz1.tsx` … `wz5b.tsx`, `markt.tsx` (Oton), `kirchen.tsx` (Pavia, Cabatuan).
- **Häuserzeile**: `zeile.tsx`, `laeden.tsx`, `provinz.tsx`, `land.tsx`, `dorfleben.tsx`, `stuecke.tsx` (Verzeichnis), dazu
  `src/strasse/bauten/` mit den Bauteilen in `teile.tsx`.
- **Wege und Plätze**: `wege.tsx` (Wege aus einem Stück, Feld `wege`), `vorplaetze.tsx` (Bausteine), `plaetze.tsx` (Stadtplatz je Station), `reisebene.tsx` (flaches Reisfeld in Pavia).
- **Vorn**: `wiesenszenen.tsx` (eine Szene je Wiese, Zuordnung in `VORNE`), `vordergrund.tsx`, `feldszenen.tsx`, `geschichten.tsx`, `vorngruppen.tsx`, `rand.tsx` (Pflanzen am Bildrand); Ufer in `ufer.tsx`,
  `kaiecke.tsx`, `strandmotive.tsx`, `hafenmotive.tsx`; Boote in `boote.tsx`, Wellen in `wellen.tsx`, Fels in `fels.tsx`.
- **Himmel und Licht**: `himmel.tsx`, `wolken.tsx` (Reihenfolge der Formen je Linie in `FOLGE`), `Anstrahlung` in `SzeneNeu.tsx` (Stärke: `strahler` in `stationen.tsx`), `ferne.tsx` (Landschaft je Linie), `fernsicht.tsx` (große Bergkette und Kanlaon, Tabelle `AUSBLICK` je Ort), `tageszeit.ts` (Geräteuhr), `nachtlicht.tsx`, `spaet.tsx`
  (`NurTag`/`NurNacht`). **Bewegung**: `SzeneNeu.tsx` (Ebenen, Fahrt), `verkehr.tsx`, `jeepney.tsx`, `tricycle.tsx`.
- **Markierungen für die Prüfskripte**: `data-fuss` (steht mit dem Nullpunkt auf), `data-frei` (davon ausgenommen), `data-ding` (Gegenstand, darf
  gerade Kanten haben), `data-glatt` (glatte Fläche gewollt), `data-dunkel` (nachts kein Licht), `data-davor` (verdeckt das Licht dahinter).
- Neues immer nach `STIL.md` bauen (Gebäude 1–13; Fels, Wasser, Felder, Übergänge, Nacht, Horizont 14–19; Wege, Vorplätze, Wiesen, Brandung, Wolken, Strahler 20–25; Berge und Boote 26–27), Gebäude zuerst im Katalog prüfen,
  nie durch `weich` schicken. Danach `luecken.mjs`, `naehte.mjs` und `verkehr.mjs`.
- **Alte Szene** (`Szene.tsx`, `gebaeude.tsx`, `vorne.tsx`, `boote.tsx`, `abnutzung.tsx`, `wahrzeichen.tsx`, `wz-*.tsx` direkt in `src/strasse/`): nicht mehr in
  der App, nicht weiterbauen. Bleibt als Rückweg, bis er den neuen Stil auf dem iPhone bestätigt hat.

## Straßen-Szene: Entscheidungen von Nikolas
- Layout Variante A: Szene oben als Bühne, Lektionsinfo darunter. Gerader Übergang zum Infobereich, keine Welle.
- Ebenen mit Parallax: Himmel → Berge → Hinterland → blasse zweite Häuserreihe → vordere Häuserzeile mit
  Wahrzeichen → Straße mit Jeepney, Haltestellen, Strommasten → unterer Rand → dunkle Pflanzen vorn.
- Gesperrte Nachbarhalte grau. Startschild nur am Linienanfang.
- **Jeepney bewusst so groß**: Hauptfigur, steht im Mittelpunkt. Alles andere untereinander stimmig (Haus <
  Kirche/Mall; Menschen, Tricycles, Bäume, Masten, Schilder passend). Das **Wahrzeichen ist klar das größte
  und wichtigste Gebäude** der Szene. Schrift am Wahrzeichen nicht tiefer als y ≈ -45, sonst verdeckt sie der Jeepney.
- **Küste nur an echten Küstenorten.** Sonst unten Straßenrand mit Wiese, Feld, Park oder Teich. Feld `ufer` in `orte.json`: `"kai"`
  (Hafen) oder `"fluss"`, sonst Strand. Er hat die Küsten-Entscheidungen bestätigt; unsichere Fälle haben ein Feld `unsicher`.
- **Wasser und Boote nur unten im Vordergrund, nie hinter den Gebäuden.** Ausnahmen: Wasserfall in Sigma, Brunnen, der Fluss
  unter den Brücken in Bago und Dao, Teiche in der Häuserzeile. Bangka **nie in der Großstadt**.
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
- Keine Emojis in der Oberfläche; eigene Symbole.
- „Bewegung reduzieren“ des Systems wird überall beachtet.
