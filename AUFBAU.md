# Aufbau der App

Vor Codeänderungen lesen. Regeln und Entscheidungen von Nikolas stehen in `CLAUDE.md`.

## Aufbau der App (live)
- Tabs: **Lernen** (Pfad), **Vokabeln** (Sets), **Wörterbuch**, **Profil** (Statistik, Serie mit Pausentag, Wochenrückblick, Stempel- und
  Grammatik-Heft je Linie aufklappbar). Hinter dem Zahnrad: Sprache, Tagesziel, Töne, „Tag und Nacht nach Uhrzeit“ (aus = immer heller Tag), Abgleich, Sicherung als JSON-Export/-Import, Prüf-Link.
- **Vokabeldaten** in `data/*.json` (1755 Wörter, Stufen 1–5), automatisch geladen, nach Dateiname sortiert.
  Neue Wörter dürfen nie Codeänderungen erfordern. Felder pro Eintrag:
  `id, hil, en, de, wortart, wurzel, affixe, beispiel_hil, beispiel_en, thema, stufe (1–5),
  nutzung ("alltag"|"formell"|"veraltet"|"ersetzt"), stattdessen, quellen[], vertrauen ("hoch"|"mittel"|"niedrig"),
  muttersprachler_geprueft, notizen`. Ton steht nicht im Eintrag, sondern in `data/aufnahmen/` (Abschnitt „Ton“).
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
- **Linien/Route** (`src/route.ts`): **Niveau (Stufe) und Linie sind zweierlei** (seit 2026-12-25). Tabelle in `src/linien.ts`: Jede Linie gehört zu einem Niveau und nimmt sich
  so viele Vokabelhalte davon, wie sie Orte hat. Die Themen bleiben immer in ihrer Reihenfolge; einen Ort verschieben heißt nur, ihn in `orte` umzustellen.
  **Kennungen beginnen mit dem Niveau, nie mit der Linie** (`3-Tiere-1` liegt auf Linie 4); auch `linieN.json` bei Sätzen und `stufeN` bei Wörtern meint das Niveau.

  | Linie | Niveau | Halte (mit Schulen) | Orte in Fahrtrichtung |
  |---|---|---|---|
  | 1 Iloilo City | 1 | 14 | Jaro, Molo, La Paz, Mandurriao, Arevalo, Lapuz, City Proper |
  | 2 Rund um Iloilo | 2 | 14 | Pavia, Santa Barbara, Cabatuan, Janiuay, Oton, Tigbauan, Guimbal, Miag-ao, San Joaquin |
  | 3 Guimaras (Boot) | 2 | 7 | Jordan, Buenavista, San Lorenzo, Sibunag, Nueva Valencia |
  | 4 Negros Occidental (Fähre) | 3 | 19 | Bacolod, Talisay, Silay, Victorias, Cadiz, Sagay, Escalante, San Carlos, Bago, La Carlota, Himamaylan, Kabankalan, Sipalay |
  | 5 Capiz | 4 | 10 | Roxas City, Panay, Pontevedra, Pilar, Dao, Sigma, Mambusao, Tapaz, Dumarao |
  | 6 Nord-Iloilo (über die Grenze) | 5 | 13 | Passi, Dingle, Barotac Nuevo, Dumangas, Anilao, Banate, Barotac Viejo, Ajuy, Concepcion, Sara, San Dionisio, Estancia, Carles |
  | 7 Soccsksargen (Flug) | 6 | noch ohne Wörter | |

- **Geteilter Halt „Zuhause“:** `2-Zuhause-1` und `2-Zuhause-2`. Wer den alten Stempel hat, bekommt beide (`src/stempel.ts`, wird beim Lesen ergänzt, auch wenn ein altes Gerät den Stand
  überschreibt). Einziger Fall, in dem `halte.json` umgebaut wurde. Tests: `tests/linien.test.ts`, `tests/pruef-kennungen.test.ts`, `tests/update.mjs` (alte Stände aus `tests/daten/pfad-24-12.json`).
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
  Karteikarten, Lernen (FSRS), Test und Zuordnen. Hier bleiben beide Richtungen wählbar. Am Desktop ist rechts immer ein Set offen (fällige, sonst verwechselte, schwere, neue).
- **Sprache beim ersten Start** (`spracheHolen` in `sprache.ts`): gewählte Einstellung, sonst der Merker `sprache-start` auf dem Gerät. Der wird einmal gesetzt: deutsches Handy oder schon vorhandener Lernstand = Deutsch, sonst Englisch. Nie `holeEinstellung('sprache', …)` direkt benutzen.
- **Erinnerung an die Sicherung** (`SicherungsHinweis.tsx`, Regeln in `sicherungsZeit.ts`): höchstens alle 30 Tage, nur ohne Anmeldung. **Neue Wörter aus Sets** stellt `Lernsitzung.tsx` immer zu dritt vor (`VORSTELLEN`).
- **Englische Bedeutungen:** Auf Knöpfen steht nur, was vor dem ersten Strichpunkt kommt, höchstens zwei Angaben (`kurzEn`). Kurzform nach vorn, Erklärung hinter den Strichpunkt. `wortartVon` lässt unpassende Wortarten weg.
- **Farbe über dem oberen Rand** (`--rand`): `randfarbe()` je Seite; am Lektionsende malt `Sonne.tsx` sie mit `randMalen()` in der Farbe der obersten Himmelszeile.
- **Wiederholen** (`Lernsitzung.tsx`, Regeln in `lernen.ts`):
  - **Nur zwei Stufen** (gewusst = `Good`, nicht gewusst = `Again`). Bei Auswahl, Tippen und Sätzen entscheidet die App, es gibt nur „Weiter“ und beim Tippen „War doch richtig“. Alte Bewertungen
    (Schwer, Leicht) bleiben im Protokoll stehen; eine Lektion speichert Wörter mit Fehler weiter als `Hard`.
  - „Aufdecken“ und die Übung „Karteikarten“ nutzen dieselbe `Wischkarte.tsx`: umdrehen, dann rechts „Weiß ich“, links „Weiß ich nicht“ (Leertaste und Pfeile).
  - **Rückgängig** für die letzte Karte: Vor jeder Antwort wird ein Abdruck der betroffenen Einträge gemerkt und danach genau so zurückgeschrieben (Karte, Protokoll, Verwechslung). Test: `tests/ablauf/rueckgaengig.mjs`.
  - Ein Set mit lauter neuen Wörtern beginnt sofort mit ihnen.
  - `heutePlan` hält die zweite Richtung eines Worts bis morgen zurück, Termine bleiben unverändert. Überall `heutePlan`/`faelligAnzahl` zum Zählen nehmen, nie `faellig <= jetzt`.
    `heute.ts` ist die eine gemeinsame Zählung für alle Anzeigen (eingestellte Richtung, rechnet auch neu, wenn im Laufe des Tages ein Wort dran ist). Test: `tests/ablauf/zahlen.mjs`: draußen = drinnen.
  - Sichere Wörter kommen im Satz (`satzFrage` in `saetze.ts`); „5 Minuten“ ist dieselbe Sitzung mit `minuten`, Reihenfolge nach `wichtigkeit`.
  - Verwechselte Paare (`verwechslung.ts`, `PaarTraining.tsx`): Jede Verwechslung und jede Übung ist ein eigener Eintrag in `einstellungen` (`paar:<id>|<id>:<zeit>`). Das Datenbankschema blieb
    dadurch gleich, und beim Abgleich zweier Geräte geht nichts verloren. Hinweis nach Fehlern: `statt()` in `pruefen.ts` (immer nur einer, höchstens zwei Zeilen).
  - Lernzeit (`lernzeit.ts`) steht als `dauer` in beiden Protokollen, höchstens 60 s je Antwort. Serie und Pausentag (`belohnung.ts`) und Wochenrückblick (`woche.ts`) werden nur berechnet, nicht gespeichert.
- **Stile** für all das: `wiederholen.css` (nach `styles.css` geladen). Symbole (`Symbole.tsx`) sind flach mit Licht rechts oben, Stempel (`Jeepney.tsx`) kleine Marken mit Landschaft je Linie.
- **Lektionsende**: Sonne geht über dem Meer auf und füllt den ganzen oberen Bildschirmteil (`Sonne.tsx`, Stil der Straßen-Szene, von ihm
  gewählt); Strahlen klappen als Fächer auf. Inhalt (Sonne, Inseln, Meer, Boot) beibehalten.
- **Schreiben mit offener Tastatur** (`tastatur.ts`, `tastatur.css`): Aufgabe, Feld und Knopf stehen fest zwischen oberem Rand und Tastatur; nur ein zu langer Aufgabentext scrollt in sich. Test: `tests/ablauf/tastatur.mjs` (acht Größen).
- **Schaffnerin** (`src/schaffnerin/`): `texte.ts` alles, was sie sagt, und ihr Name (nur hier ändern); `anlass.ts` entscheidet, wann sie kommt (ohne Datenbank, `tests/schaffnerin.test.ts`); `useSchaffnerin.ts` verbindet mit der
  Startseite und merkt sich Gesagtes in `einstellungen` (`schaffnerin…`, geht mit Abgleich und Sicherung mit); `puppe.ts` Haltungen als Zahlen und die Bewegung dazwischen (ohne React), `figur.tsx`, `glieder.tsx` die Zeichnung,
  `Bewegt.tsx` bewegt sie, solange sie da ist; `Auftritt.tsx` (Platz, Blase, Ausschnitt) wird erst geladen, wenn sie kommt. Welche Linien sie nennt, kommt aus `linien.ts`. `alt/` ist die erste Fassung, nur für die Vorschauseite.
  Vorschauseite nur für ihn: `…/?schaffnerin` (alt und neu nebeneinander, Haltungen und Eigenheiten in Bewegung, Entwürfe, jeder Auftritt per Knopf, ohne Lernstand). In Tests ist sie aus, außer mit `mitSchaffnerin: true`. Regeln der Figur: `STIL.md` 36.
- **Klänge** (`src/klang.ts`): `spielen(name, { stufe, laut, warten, tempo, ab })` und `folge([ms, name], …)`; `klang.richtig()` usw. für Lektionen (mehrere richtige steigen, nach einem Fehler von vorn). Dateien in `src/klaenge/*.m4a`, gerechnet von
  `node scripts/musik/bauen.mjs klaenge` aus `scripts/musik/app.mjs`; `name-1`, `name-2` … sind Fassungen, die sich abwechseln. Neuer Klang: dort eintragen, bauen, fertig; auf die Hörseite kommt er in `src/hoerprobe/`.
  `vorrang('aussprache' | 'jingle')`: Aussprache macht alles andere leiser, es gibt nie zwei Jingles zugleich. Alles lädt im Hintergrund und liegt danach im eigenen Offline-Speicher `klaenge`. `klingen` darf nur, was `src/hoerzeit.ts` erlaubt (Schalter, „Gerade kein Ton“,
  nach 5 Minuten ohne Berührung still). Auf der Prüfseite ist alles aus.
- **Umgebung** (`src/umgebung.ts`): `stimmungAm(ort, szene, stunde)` entscheidet je Halt (Meer, Zuckerrohr, Vögel, Hahn, Grillen, Gecko, Glocke, Wasserfall), überblendet beim Wischen. **Startklang** (`src/startklang.ts`): iOS erlaubt beim Öffnen keinen Ton, dort kommt bei der ersten
  Berührung innerhalb von 25 s die kurze Fassung. Nachprüfen, was ausgelöst wurde: `performance.getEntriesByType('mark')` (`klang …`, `umgebung …`).
- **Musik** (`src/musik.ts`, `src/musikplan.ts`): `useMusik('lied' | 'thema' | null)` in `Strassenpfad.tsx` sagt, was passt; `anpassen()` bringt das Klingende dorthin. Dateien in `src/musik/` (`lied`, `thema`, Überleiter `zum-thema` und `zum-lied`, alle aus
  `scripts/musik/bauen.mjs`), geladen erst nach dem Intro, danach offline im Speicher `musik` (nicht Teil der App-Dateien). Entpackt mit 24 kHz, das halbiert den Speicher. Wechsel nur auf halben Takten; `liedAb` lässt das Lied nur an Stellen wieder einsetzen,
  die auf G beginnen, weil der Überleiter dorthin führt (`tests/musik.test.ts`). Eine Aussprache macht sie kurz leiser. Werden Tempo oder Takte eines Lieds geändert, `musikplan.ts` mitändern. Schalter: `einstellungen` → `musik`. In Tests ist sie aus, außer mit `mitMusik: true`.
- **Hörprobe** (`src/hoerprobe/`, `…/?musik`, nicht verlinkt): fertige Dateien in `public/hoerprobe/`, berechnet von `scripts/musik/bauen.mjs` (`stuecke.mjs` Noten, `kai.mjs` die neuen Fassungen von „Morgens am Kai“, `klaenge.mjs` Instrumente,
  `natur.mjs` Meer, Möwen, kurze Klänge, `mischung.mjs` „Alles zusammen“ mit festen Zeiten und Pegeln). Die Schleife liegt vorn und hinten 0,25 s über, damit die Komprimierung an der Naht nicht knackt. Die Dateien werden nicht offline gespeichert.
  Fassungen desselben Stücks (`KAI` in `spieler.ts`) wechseln im selben Takt, auch bei anderem Tempo (`tempo` in `STUECKE`).
- **Start und Intro** (`src/start.ts`, `src/intro/`): Goldene Klingen fliegen dicht an der Kamera vorbei in die Tiefe und werden zur Sonne, dann Strahlen und Name (Zeiten in `ZEIT`, zusammen
  knapp 3 s); danach wandert die Sonne in 0,7 s an ihren Platz in der Szene, nachts wird sie zum Mond. Einmal je Öffnen, Antippen oder Taste
  überspringt, nicht nach Updates und nicht im Prüfmodus. Die App lädt dahinter, sobald der Zeichner läuft.
  - Strahlen bremsen weich ab und haben in jedem Bild nur eine Biegung; der Hintergrund wandert über mehr als eine Sekunde wie ein Morgenrot. Die Auflösung entscheidet vorab `probe`, nie mitten im Flug.
    Nur Antippen oder eine Taste beendet das Intro, eine Größenänderung nicht.
  - **Nichts Schweres, solange sich etwas bewegt:** Die Straße wird erst aufgebaut, wenn alles stillsteht (`introRuht` in `buehne.ts`, Meldung `ruht` bei 2,9 s; Antippen löst es sofort aus). Nur in Safari: Chrome zeichnet unabhängig weiter, und mit langem Stau samt Kamerafahrt würde der Start dort bis 1,6 s länger. Vorher
    lag dieser Aufbau mitten im Flug und hielt auf dem iPhone das Bild bis 0,2 s an. Die Dateien laden trotzdem früh.
  - **Ebenen statt Leinwand** (seit 2026-12-29, `ebenen.ts`, `vorlagen.ts`): Der Zeichner malt vor dem Start alle Formen auf Sammelbilder (etwa 0,3 s, noch im hellen Dunst), danach verschiebt, verzerrt und
    blendet nur noch der Grafikchip. Los geht es, wenn alles gezeichnet ist und vier Bilder ruhig waren. Die Leinwand übernimmt beim Laden, bei Größenänderung und beim Übergang in die Straße. Der alte Weg
    (`leinwand`) bleibt wählbar: Messseite, gemerkt in `startweg.ts`. Regeln für Safari: Bewegungen nie mit `delay` anlegen (starten sonst über die Seite), Bilder als Sammelbild übertragen, nie einzeln.
  - **Heller Beginn:** Startbilder, Seite, Leisten und die Fläche `.dunst` haben dasselbe fast weiße `#fdfcf9`, der Dunst löst sich in 0,36 s auf. Safari liest die Leistenfarbe nur einmal, deshalb bleiben die Leisten
    dort beim Start hell. Der Schleier hinter der Uhr folgt der Farbe von `#intro`: Weinrot erst ab `.name`, wenn der Himmel oben wirklich rot ist.
  - Eine bereitliegende neue Fassung lädt nie, solange das Intro läuft (`aktualisierung.ts`), sonst blitzt es mitten im Flug.
  - `takt.ts` (nur noch für die Leinwand): Safari gibt Arbeitern einen ungenauen Bildtakt (15–23 ms statt 16,7). Dort zählt der Zeichner selbst, die Seite schickt ihm je Bild die Uhrzeit des Bildschirms zum Angleichen. Chrome bleibt beim eigenen Takt.
  - Wo Sonne und Name stehen, sagt `lage()` in `zeichner.ts`: am Handy der Name unter den Ringen, quer mit kleinerer Sonne, auf großen Schirmen dicht unter der Sonne. Der Ladetext hängt am Namen.
  - `zeichner.ts`: Hintergrund, Klingen, Scheibe, Strahlen, Übergang. Die runde Fassung liegt in `alt/`: Daraus ist das Icon gezeichnet, nicht löschen.
  - `ladestand.ts`: wie weit die App wirklich ist, acht Schritte. Dateien melden sich über die Ladeliste des Browsers, `lernstand`, `strasse` und `fertig` meldet die App mit `geschafft`.
    Intro (stehendes Bild, nach 350 ms „Lädt …“) und Ladebild (`src/strasse/neu/laden.tsx`) zeigen denselben Stand. Unter 350 ms ist nichts zu sehen, ab 5 s ein freundlicher Satz.
  - `buehne.ts`: Brücke zur Szene (`buehneMelden` sagt, wo Sonne und Horizont sind; `nachIntro` ist der Anschluss für eine spätere Kamerafahrt).
  - Vom Homescreen (`.vom-home` in `index.html`) ist `#intro` normaler Inhalt statt `fixed`: iOS schneidet feste Flächen beim Start eine halbe Sekunde lang unten ab,
    obwohl alle gemeldeten Höhen stimmen. Nur im Film zu sehen, nie an Zahlen.
  - `#intro` und sein Grundstil stehen in `index.html`, Stile laden erst danach (sonst weißer Blitz). Die Leinwand blendet nicht ein, sonst tauchen Ströme im Bild auf.
  - Tests überspringen das Intro, außer mit `newContext({ mitIntro: true })`.
- **Prüfmodus** (`…/?review`, `Pruefmodus.tsx`, `pruefdaten.ts`, `grammatikpruefung.ts`): Wörter, Sätze, ähnliche Wörter und Grammatik-Lektionen (365 Stücke), auf Englisch und ohne
  Anmeldung. Antworten liegen im Browser (`localStorage`, Schlüssel `pruefung`), jede mit Text und Zeitpunkt. Jede Änderung liest den Stand frisch, damit zwei Tabs sich
  nicht überschreiben. Verschickt wird immer alles, als `.txt` (Android teilt keine `.json`). Ändert sich ein Text nach ihrer Antwort, kommt das Stück noch einmal.
  Einarbeiten: `data/pruefung/antworten.json` merkt sich die neueste Antwort je Stück, `offen.json` sammelt Korrekturen; erledigte dort löschen.
- **Nie hängen bleiben**: Kommt die Szene nicht (Datei fehlt, Zeichenfehler, länger als 7 s), kommt eine einfache Ansicht (`laden.tsx`, `SzenenGrenze` in
  `Strassenpfad.tsx`) und man kann weiterlernen. Kommt die ganze App nicht, zeigt `notausgang.ts` einen Knopf zum Neuladen. Test: `tests/ablauf/notfall.mjs`.
- **Logo** „Sonne halb im Meer“ (`untergang` in `logo/varianten.ts`, Auswahl `GEWAEHLT`): `node scripts/icons.mjs` schreibt alle Icons und Startbilder. `glanz` legt ein Licht genau auf eine Wellenkante.
  Sonne von Intro, Ladebild und Lektionsende: `src/intro/sonnenform.ts` (Klingen); Sonne des Logos: `src/intro/alt/sonnenform.ts` (rund).
- **Einstufungstest** pro Linie (Guimaras hat einen eigenen); geschaffte Halte werden gutgeschrieben.
- **Ton**: Nur echte Aufnahmen, nie eine Computerstimme. `data/aufnahmen/liste.json` (Kennung → Datei) sagt der App, was es gibt; `stand.json` merkt sich je Kennung Text, Zeitpunkt, Zufallskennung der Person
  (nie ein Name), aussortiert oder gelöscht. Beides schreibt nur `scripts/aufnahmen.mjs`. Die Tondateien liegen **nicht** auf `main`, sondern im Zweig `ton` ohne Verlauf (gelöscht heißt damit wirklich gelöscht);
  der GitHub-Action holt ihn beim Bauen nach `public/ton/` (gitignored).
  `aufnahmen.ts` = was es gibt, `tonspeicher.ts` = eigener Offline-Speicher `ton` (gehört = gespeichert; 8 s nach dem Start kommt die aktuelle Linie, dann Linien mit gelernten Wörtern), `ton.ts` = Rechnen
  mit Tonproben ohne Browser (zuschneiden mit etwas Rand, −20 dB, langsamer ohne tiefere Stimme), `Aussprache.tsx` = abspielen (`sprich`, `Vorlesen`).
- **Einsprechen** (`Einsprechen.tsx`, `sprechspeicher.ts`, Teil von `?review`): Aufnahmen liegen in einer eigenen IndexedDB `einsprechen`, getrennt von ihren Antworten in `localStorage`. Wozu eine Aufnahme gehört, steht
  vor dem ersten Ton fest. Nichts wird automatisch bewertet: Sie hört nach jeder Aufnahme genau die Fassung, die in die App kommt; gemeldet wird nur, wenn gar kein Ton ankam. `lage` sagt, was offen ist; `packen` legt Antworten und neue Aufnahmen in Dateien zu höchstens 6 MB; Gelöschtes, das schon verschickt war, geht als Vermerk mit.
- **Hören** (`HoerModus.tsx`, `Hoeren.tsx`, `hoerplan.ts`): Übung im Tab Vokabeln ab 15 gelernten Wörtern mit Ton (`HOEREN_AB`), ändert keine Wiederholungstermine. Dazu bis zu zwei Höraufgaben je Lektion und rund 30 % der
  Karten Hiligaynon → Deutsch beim Wiederholen. „Gerade kein Ton“ (`keinTon.ts`) gilt auf diesem Gerät bis zum Ende des Lerntags; ist eine Aufnahme nicht zu laden, wird aus der Aufgabe still eine zum Lesen.
- **Lernen-Tab = Straßen-Ansicht** (`Strassenpfad.tsx`, Szene in `src/strasse/neu/`, wird getrennt nachgeladen):
  oben die Szene der gewählten Linie (nur rund um den gezeigten Halt gezeichnet, sonst zu zäh), darunter
  Linienauswahl, Infos zum Halt (Blättern ‹ ›, Schilder antippbar), Wiederholen-Karte, Statusleiste,
  Einstufungstest. „Lektion starten“ öffnet das bisherige Halt-Blatt mit den Abfrage-Schaltern.
  Nach einer geschafften Lektion fährt der Jeepney zum nächsten Halt. Der alte senkrechte Pfad (`Pfad.tsx`,
  `Landschaft.tsx`) ist nicht mehr eingebunden; `Pfad.tsx` liefert noch Halt-Blatt und Grammatik-Blatt.

- **Wischen** (`src/strasse/neu/wischen.ts`): Finger, Maus und Trackpad bewegen dieselbe Kamera wie die Pfeile und die Fahrt am Stau entlang; `zielHalt` (`wischregeln.ts`): Ein
  Wisch ist immer genau ein Halt, der Nachlauf des Trackpads zählt nie doppelt. Senkrechtes Scrollen bleibt beim Browser (`touch-action: pan-y`), nach einem Wisch wird der Klick verschluckt. Während der Jeepney fährt, ist Wischen aus (`fest`).
  - **Gefühl** (`feder` in `wischregeln.ts`): kritisch gedämpfte Feder, Wert 0.0085 („wie früher“, sein Wunsch vom 29.12.2026): nimmt nach dem Loslassen Fahrt auf, läuft lang und weich aus. Auf der Messseite wählbar: straffer, weicher (`GEFUEHLE`, gilt je Gerät).
    Nie eine eigene Kurve dafür erfinden, nie „wird nur langsamer“: Das fand er statisch und abrupt.
  - **Fahrt auf dem Grafikchip** (`abheben` in `SzeneNeu.tsx`): Ist der Weg bis zum Halt gezeichnet, bekommen alle Ebenen dieselbe Federkurve als fertige Bewegung (Web Animations, nur `transform`, gemeinsame `startTime`). Danach darf die Seite arbeiten, ohne dass die Straße stockt.
    Leere Ebenen bleiben draußen, sonst rechnet der Browser doch jedes Bild selbst. **Jede sichtbare Ebene muss mit**, auch wenn sie selbst ein `svg` ist (Jeepney, sein Licht): Am 29.12. blieb der Jeepney sonst am Bildschirm stehen. Test: `wischen.mjs haften`.
    Kleine Ebenen am Jeepney (Stau, davor, Lichter) brauchen die unsichtbare Linie `Naehe`, sonst malt Safari sie erst nach der Rückfahrt wieder. Fehlt noch etwas, geht es Bild für Bild (`gleiten`) bis an den Rand des Gezeichneten, dann hebt sie ab. Greift der Finger hinein, übernimmt er an der sichtbaren Stelle (`fassen`), der Rest läuft unter ihm weiter (`rest`, `folgen`).
    Die Kamera darf nur dorthin, wo jetzt **und** nach allen bestellten Änderungen gezeichnet ist (`sicher` in `portionen.ts`), nie auf eine leere Stelle.
  - **Neuer Halt** (`merken`, `melden` in `wischen.ts`): gilt sofort (`data-ziel` an `.st-szene`, daran lesen die Prüfskripte), gemeldet wird er erst auf dem letzten Punkt der Fahrt oder wenn jemand einen Knopf drückt. Beim Loslassen und während der Fahrt baut React nichts neu auf.
    Am Straßenende hält der Rand dagegen (`amRand`, `HINAUS`), sonst addiert sich der Schwung mehrerer Wische. Eilig gezeichnet wird nur bis zum Zielhalt, der danach nebenbei (`wuensche(bereich, eilig)`), sonst gibt es wieder lange Bilder.
- **Messseite** (`src/messen/`, `…/?messen`, auch Einstellungen → Straße): normale App mit einer Tafel, misst Wischen, Stau und Startanimation. Der Stau ist dort immer da (`MESSEN` in `ereignisse.ts`), der Lernstand wird nur gelesen. Was gerade läuft, meldet `neu/messung.ts`.
- **`Weite`** (`SzeneNeu.tsx`): unsichtbare Linie, die den Ebenen `mitte` und `strand` eine feste Breite gibt. Ohne sie malt Safari beim Nachzeichnen und Wegräumen die ganze Ebene neu (bis 290 ms Stillstand).
- **Portionen** (`portionen.ts`): `useBereich` zeichnet um den gezeigten Halt herum in Viertelhalten nach, beide Nachbarn stehen bereit, Entferntes fliegt nach 0,9 s raus; `nachUndNach` rechnet
  das Lampenlicht in Häppchen von 6 ms. Nie eine ganze Szene auf einmal nachladen, das gab Hänger bis 0,75 s. Messen: `tests/szene/blaettern.mjs`.
- **Der Jeepney steht nur auf der Linie, auf der man wirklich ist**; auf anderen ist die Haltestelle leer, und der Stau gehört zum Jeepney. Beim Wechsel fährt er hinaus und auf der neuen Linie herein.
- **Blätter und Rückfragen** (`blattTasten.ts`): Esc schließt, der Fokus geht hinein und zurück, und keine Taste erreicht die Aufgabe dahinter. Neue Blätter immer damit bauen.
- **Linienwechsel** (`Linienwechsel` in `Strassenpfad.tsx`): Die alte Linie bleibt als ruhendes Bild stehen, bis die neue fertig gezeichnet ist (`onBereit`). Bei schnellem Tippen wird nur die zuletzt
  gewählte Linie gezeichnet; Angefangenes bricht ab und wird freigegeben (`Abschied` in `neu/puls.ts`). Der Knopf ist sofort markiert.
- **Puls** (`src/strasse/neu/puls.ts`): Alles, was sich endlos **in** Zeichnungen bewegt, läuft nicht selbst, sondern rückt gemeinsam alle 62 ms weiter (`taktgeber`, Wellen über `imTakt`). Einzeln laufende Animationen in
  großen SVGs bauen sonst 60-mal je Sekunde das ganze Bild neu auf; das war die Hauptursache der Hitze. Räder und Flügel liegen als eigene Ebenen darüber (`neu/fahrend.tsx`).
  Beim Wischen steht er nur, solange die Straße wirklich saust (`geschoben`, ab 0,3 Punkte je ms); liegt der Finger still oder rollt sie aus, geht es nach 150 ms weiter. Die Zeit der Szene steht dabei mit, deshalb springt nichts.
  Bei der Fahrt des Jeepneys stehen Boote und Fahnen, hinter Blättern, Lektionen, im Hintergrund und weggescrollt (`ruht`) der ganze Takt; nach 40 s ohne Berührung schläft die Szene sanft ein, beim Antippen wacht sie auf.
  Aufschiebbare Arbeit gehört in `inRuhe`. Nie während einer Bewegung `getAnimations`, `getCTM` oder `playState` abfragen: Das erzwingt eine Neuberechnung.
- **Kein `:has(…)` und kein Klassenschalter mit allgemeinem Ziel** (`> *`, `> :not(…)`, `[class^=…]`) auf Vorfahren der Szene: Eine solche Regel ließ den Browser bei jedem neuen Element alle 13.000 Elemente neu berechnen.
- **Schaukelndes auf dem Grafikchip** (`neu/schaukeln.ts`): Boote, Leinen, Bojen, Fahnen, Wäsche und Dampf werden, sobald nichts anderes ansteht, aus der Zeichnung kopiert und liegen als kleine eigene Bilder darüber
  (`.neu-schaukelt`), weich bewegt statt in Stufen. Die Zeichnung bleibt die einzige Quelle: Neue Boote und Fahnen mit den üblichen Klassen (`Schwimmend`, `Leine`, `boje`, `weht`, `weht-fahne`) gehen von selbst mit. Schaum, Ringe
  und Spiegelung bleiben im Puls. Was davor liegt, wird mitkopiert. Liegt ein Boot auf der Grenze zweier Abschnitte, zeigt jeder seine Hälfte: Darum gibt es eine gemeinsame Uhr (`schaukelzeit` in `puls.ts`), der Takt kommt vom Ort,
  und alle Abschnitte setzen im selben Augenblick ein. Die Uhr nie als Animation ohne Ziel bauen, das hält den Browser in jedem Bild wach. Prüfen: `tests/szene/boote-vergleich.mjs`.
- **Schwache Geräte** (`neu/zaeh.ts`): Stockt es dauerhaft, fallen in drei Stufen Nebenbewegungen weg (erst Glitzern und Dampf, dann weniger Verkehr, zuletzt Boote und Fahnen). Nur nach unten, gilt für den Lerntag
  (`localStorage` `zaeh`), am nächsten Tag eine Stufe höher. Ein vierfach gebremster Prozessor löst nichts aus.
- **Nach einem Neustart** (`src/neustart.ts`): `ort` merkt sich Tab, Linie, Halt und offene Übung (nach Neuladen am selben Lerntag, nach Neuöffnen 30 Minuten), `entwurf` die Antworten einer angefangenen Lektion,
  Grammatik oder Einstufung (12 h). Zwei Abstürze in 5 Minuten: sparsame Ansicht ohne Straße mit Knopf „Straße wieder zeigen“. Test: `tests/ablauf/neustart.mjs`. Skripte, die neu laden, landen deshalb auf dem letzten Tab.
- **Untere Leiste** (`TabKnopf.tsx`, `TabSymbole.tsx`): drei Symbolsätze, eingebaut ist `GEWAEHLT`. Farben über `--ts-form/--ts-akzent/--ts-grund/--ts-fuell`, Bewegung `.ts-beweg`.
- **Scrollen am Handy**: Die vier Hauptseiten scrollen in einem eigenen Bereich (`.rolle` in `styles.css`), die Seite selbst steht still. Sonst klappt Safari seine Leiste ein, die Szene wird mitten im Scrollen neu
  gezeichnet und alles springt. Höhe immer `lvh`, nie `dvh`. Der Himmel ist über den oberen Rand hinaus weitergezeichnet. Scrollstand nur über `gescrollt()`/`nachOben()` (`geraet.ts`) lesen und setzen.
- **Dehnen am Rand (iOS)**: `overscroll-behavior: none contain` (senkrecht federn, aber kein Neuladen durch Ziehen). iOS zeigt dabei den Hintergrund von html und body, deshalb haben beide
  `--rand`; die Farbe setzt `randfarbe` in `geraet.ts`, auf der Startseite meldet die Szene ihre Oberkante über `himmelsrand`. Unten deckt `body::after` (feste Sandfläche) ab.
  `body::before` ist schon der Schatten hinter der Uhr: nicht überschreiben.

## Testseiten und Prototypen (nicht live)
- **Symbole der unteren Leiste** http://localhost:5173/logo/symbole.html: alle drei Sätze in echter Größe, Handy und Desktop.
- **Szene** `strasse-prototyp/neu/`: http://localhost:5173/strasse-prototyp/neu/ zeigt dieselbe Szene wie die App.
  `?linie=&halt=&still=&zeit=&nur=1`: `still` = Nummer der Station ab 0, 1.5 = Mitte der Strecke; `zeit` = Stunde.
  `?wz=…&zoom=3` zeigt ein Wahrzeichen ohne Jeepney, `?bogen=…&zoom=2` Einzelteile.
- **Stau** `strasse-prototyp/stau/` mit eigenem Bau (`vite.config.ts` dort, `npm run stau`, Port 4290). `src/db.ts` ist durch `keine-db.ts` ersetzt: kein Lernstand, kein Abgleich.
  Alles steht in der Adresse: `?linie=&halt=&stunden=&saat=&licht=tag|abend|nacht&fassung=ruhig|schwungvoll&derb=&stau=&fahrt=&ton=&start=1` (`start=1`: mit Intro).
  `bild.html` zeigt ein Standbild, `katalog.html` alle Fahrzeuge und Rollen. `window.stauGriff.current` steuert die Szene aus Skripten.
- **Katalog** http://localhost:5173/katalog/ (Gebäude, mit Graustufen-Schalter) und `/katalog/fahrzeuge/`. Nur im Dev-Modus.
- **Übersicht aller Stationen** `abnahme/` (Bilder nur lokal, neu mit `node abnahme/aufnehmen.mjs`).
- `strasse-prototyp/` (ohne `neu/`) ist die alte Szene; `testversion/` baut sie zum Teilen (die Sync-Adresse darf nicht hinein, danach prüfen).
- **Entwürfe Desktop-Startseite** `strasse-prototyp/entwuerfe/?layout=a|b`: A ist eingebaut, B bleibt zum Vergleich.
- **Logo und Intro** http://localhost:5173/logo/: drei Intro-Fassungen mit Übergang (A ruhiger, B kräftiger, bisherige), nochmal, halbe Geschwindigkeit, Tageszeit,
  Handy/Desktop, die Sonne dreimal nebeneinander, alte Logo-Entwürfe. Das gültige Logo groß, von nah und in allen Größen: http://localhost:5173/logo/absegnen.html. Einzeln: `/logo/probe.html?fassung=kraft|ruhig|alt&zeit=21&tempo=0.5`.
- **Karte** `karte-prototyp/`: zoombare 2.5D-Karte Iloilo/Guimaras. **Auf Eis seit 2026-12-18** (nicht verworfen).
  Falls er sie wieder aufnimmt: Geodaten (Flüsse, Straßen, Küsten) nie verändern; Platzierung in festen
  Ebenen mit Prüffunktion (`pruefung.ts`, Ziel 0 Verstöße); Stil Kurzgesagt-artig und kräftig (Ausnahme von
  „matt“).

## Straßen-Szene: Aufbau (`src/strasse/neu/`)
- **Station** = Eintrag in `ort1.tsx` … `ort5.tsx` (nach Niveau, nicht nach Linie; Felder in `stationen.tsx`: Wahrzeichen, Nachbarn, Platz, Weg, Motiv, Vordergrund).
  Zone, Küste und Zufallswert pro Ort stehen in `src/strasse/orte.json`, der Name des Wahrzeichens in `wahrzeichen-namen.ts`.
  Schulen: Zuordnung und Umgebung in `schulen.tsx`, Zeichnungen in `schulen-stadt.tsx`, `schulen-dorf.tsx`, `schulen-land.tsx`, `schulen-insel.tsx`, `schulen-negros.tsx`, gemeinsame Teile (Klasse, Schüler, Dächer) in `schulteile.tsx`. Zucker (Victorias, Passi): `zucker.tsx`. Leuchttürme (Carles, Nueva Valencia): `leuchttuerme.tsx`. Wahrzeichen: `wz1.tsx` … `wz5b.tsx`, `guimaras.tsx` (San Lorenzo, Sibunag), `markt.tsx` (Oton), `kirchen.tsx` (Pavia, Cabatuan), `hafenbauten.tsx` (Lapuz und Bauteile), `hafenbauten2.tsx` (Dumangas, Cadiz, San Carlos, Escalante, Estancia).
  Lapuz ist breiter als andere Halte: `weite` und `becken` in `ort1.tsx` halten Platz für das Containerschiff frei.
- **Häuserzeile**: `zeile.tsx`, `laeden.tsx`, `provinz.tsx`, `land.tsx`, `dorfleben.tsx`, `stuecke.tsx` (Verzeichnis), dazu
  `src/strasse/bauten/` mit den Bauteilen in `teile.tsx`.
- **Wege und Plätze**: `wege.tsx` (Wege aus einem Stück, Feld `wege`), `vorplaetze.tsx` (Bausteine), `plaetze.tsx` (Stadtplatz je Station), `reisebene.tsx` (flaches Reisfeld in Pavia).
- **Neuere Wahrzeichen** liegen je in einer eigenen Datei `wz-<ort>.tsx`; gemeinsame Alterungsspuren in `verwitterung.ts`. Sigma hat seinen Platz zusätzlich in `plaetze.tsx`.
- **Drehende Windräder** (San Lorenzo): Feld `raeder` am Wahrzeichen, `Rotor` in `SzeneNeu.tsx`; jedes Rad ist eine eigene kleine Ebene und steht still, wenn „Bewegung reduzieren“ an ist.
- **Weite Flächen hinter der Straße** (`weite.tsx`): Feld `flach` an der Station (`art`: teich, meer, salz, mangrove). Nachbarn mit `flach` werden zu einer Zone; Häuser, Hinterland und Berge hören dort von selbst auf,
  `Uferstreifen` und `Sandrand` machen den Übergang. `lampen` (`inseln`, `mitte`, `hinten`) liegt in einer eigenen Ebene, sonst schluckt nachts der Bildfilter das Licht.
  Motive: `nehrung.tsx` (Ajuy, Concepcion), `inseln.tsx`, `mangroven.tsx`, `guimaras.tsx` (Sibunag). Hänge, die ein Wahrzeichen ins Hinterland einbetten: Feld `hang`.
- **Strandgut** zwischen den Halten: `strandfunde.tsx`. **Glocke** von Pan-ay: `glocke-panay.tsx`.
- **Nichts doppelt je Linie**: `tests/szene-doppelt.test.ts` prüft Läden, Sonderbauten, Feldszenen, Vordergrund und Ufermotive. Nach jedem Umstellen von Orten laufen lassen.
- **Pototan** ist seit 2026-12-25 keine Station mehr; die Zeichnung liegt in `aufgehoben.tsx`.
- **Vorn**: `wiesenszenen.tsx` (eine Szene je Wiese, Zuordnung in `VORNE`), `vordergrund.tsx`, `feldszenen.tsx`, `geschichten.tsx`, `vorngruppen.tsx`, `rand.tsx` (Pflanzen am Bildrand); Ufer in `ufer.tsx`,
  `kaiecke.tsx`, `strandmotive.tsx`, `hafenmotive.tsx`; Boote in `boote.tsx`, Schiffe in `containerschiff.tsx`, `faehren.tsx`, `fischerei.tsx` mit gemeinsamen Teilen in `schiffsteile.tsx`, Wellen in `wellen.tsx`, Fels in `fels.tsx`.
- **Himmel und Licht**: `himmel.tsx`, `wolken.tsx` (Reihenfolge der Formen je Linie in `FOLGE`), `Anstrahlung` in `SzeneNeu.tsx` (Stärke: `strahler` in `stationen.tsx`), `ferne.tsx` (Bergketten und Landschaft je Linie), `fernsicht.tsx` (Kanlaon und Iloilo City in der Ferne, Tabelle `AUSBLICK` je Ort; Rauch als CSS-Animation `neu-dampf`), `tageszeit.ts` (Geräteuhr), `nachtlicht.tsx`, `spaet.tsx`
  (`NurTag`/`NurNacht`). **Bewegung**: `SzeneNeu.tsx` (Ebenen, Fahrt), `verkehr.tsx`, `jeepney.tsx`, `tricycle.tsx`.
- **Markierungen für die Prüfskripte**: `data-fuss` (steht mit dem Nullpunkt auf), `data-frei` (davon ausgenommen), `data-ding` (Gegenstand, darf
  gerade Kanten haben), `data-glatt` (glatte Fläche gewollt), `data-dunkel` (nachts kein Licht), `data-davor` (verdeckt das Licht dahinter).
- Neues immer nach `STIL.md` bauen (Gebäude 1–13; Fels, Wasser, Felder, Übergänge, Nacht, Horizont 14–19; Wege, Vorplätze, Wiesen, Brandung, Wolken, Strahler 20–25; Berge und Boote 26–27; Schiffe und Hafenbauten 30–31), Gebäude zuerst im Katalog prüfen,
  nie durch `weich` schicken. Danach `luecken.mjs`, `naehte.mjs` und `verkehr.mjs`.
- **Stau** (`src/strasse/stau/`, in der App und auf der Testseite): hängt über die Prop `zusatz` in `SzeneNeu.tsx` (Typen in `neu/anschluss.ts`); ohne sie bleibt die Szene, wie sie war.
  `logik.ts` (Länge, Laune, Reihenfolge aus Ereignissen), `anordnung.ts` (wer steht wo, samt Füllfahrzeugen; Zufall hängt nur am einzelnen Fahrzeug, damit nach einer Lektion der Rest derselbe bleibt), `fueller.tsx` (Füllfahrzeuge, Drängler, Läufer, Leinen, Kram), `rollen.tsx` (22 Figurengruppen), `wagen.tsx` (Autos, Vans, Laster, Busse), `jeeps.tsx` (acht andere Jeepneys, Auswahl nach `saat % 8`), `wagenteile.tsx` (Radkästen, Spiegel, Dachlast), `figur.tsx`, `reihe.tsx`, `vorne.tsx` (Polizist, Mann an der Haube),
  `gegenverkehr.tsx`, `blasen.tsx`, `sprueche.ts`, `fahrt.ts` (Tempo der Kamerafahrt), `StauSzene.tsx` (Regie: Kamerafahrt, Wischen, Vorbeiwinken, Jubel).
  „Stau ansehen“ (`hinblenden`): Das Bild bleibt stehen und lebt weiter, bis die ganze Strecke in Portionen gezeichnet ist, erst dann wird kurz umgeblendet. Antippen blendet weich zurück (`abbrechen`); `ueberspringen` springt sofort.
  In der App: `ereignisse.ts` liest den Lernstand (nur lesend) und macht daraus Ereignisse, `useStau.ts` entscheidet über Kamerafahrt und Auflösen nach einer Lektion, `AppSzene.tsx` ist die Szene mit eigener
  Fehlergrenze (bei Absturz oder Ladefehler steht dort `SzeneNeu`), `Karte.tsx` die Übersetzung beim Antippen. Die Szene bekommt immer dieselben Rückrufe und wird während einer Fahrt nie neu gezeichnet.
  Beim Auflösen wird auch gezeichnet, was noch außerhalb des Bildes steht und gleich hindurchfährt (`zieht`). Zeichenreihenfolge überall über `ebene(dy)`.
  Schalter: Einstellungen `stau`, `stau-fahrt`, `stau-derb`. Während das Intro läuft, hält `buehneSperren` (`intro/buehne.ts`) es an, bis die Kamera am Stauende steht.
  Sprüche: `data/stau/sprueche.json`; danach `node scripts/stau-sprueche-schreiben.mjs` für die englische Liste. Sie dürfen nie in `data/*.json` oder `data/saetze/` (Test in `tests/stau.test.ts`).
- **Alte Szene** (`Szene.tsx`, `gebaeude.tsx`, `vorne.tsx`, `boote.tsx`, `abnutzung.tsx`, `wahrzeichen.tsx`, `wz-*.tsx` direkt in `src/strasse/`): nicht mehr in
  der App, nicht weiterbauen. Bleibt als Rückweg, bis er den neuen Stil auf dem iPhone bestätigt hat.
