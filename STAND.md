# Stand und nächste Schritte

Stand: 2026-12-24, spät abends. Regeln stehen in `CLAUDE.md`, der Aufbau in `AUFBAU.md`, abgeschlossene Runden in `STAND-ARCHIV.md`.

## Zuletzt gemacht (Auftrag „Prüfseite, Intro-Anfang, Notizen“)
- **Prüfseite für seine Freundin** (`…/?review`): Antworten gehen nicht mehr verloren, Grammatik-Lektionen als eigener Bereich, mehrere Dateien lassen sich einarbeiten.
  Link und englische Nachricht hat er bekommen.
- **Intro, erster Teil neu:** räumlicher Strudel in die Tiefe. B „Kräftiger“ ist eingebaut und von ihm so entschieden; A „Ruhiger“ und die bisherige Fassung stehen auf `/logo/`.
- Geprüft: Logik-Tests, alle App-Abläufe (drei davon wegen Überlast des Macs einzeln wiederholt, dann grün), Prüfseite live am Handy- und Desktop-Format, 365 Grammatik-Stücke in Safari im Simulator, Teilen-Menü im Simulator. Intro als Bildfolge
  hochkant und quer, im Simulator (iPhone 17) in Safari und vom Homescreen gefilmt. Flüssig: 17 ms je Bild, auch sechsfach gebremst; Rechenzeit wie bei der alten Fassung.
- **Nicht geprüft:** echtes iPhone, Android, Messenger-Browser, offline, Abgleich mit seinem Konto. Szene selbst unverändert, deshalb `luecken`, `naehte`, `verkehr`, `tempo` nicht wiederholt.
- Lernstand: an Wörtern, `halte.json` und Datenbank wurde nichts geändert.

## Nächste Schritte
1. **Dateien seiner Freundin einarbeiten**, sobald er sie schickt: `node scripts/pruefung-einarbeiten.mjs …`, dann `node scripts/aehnliche-liste.mjs`, `npm run check-data`, und die
   Korrekturen aus `data/pruefung/offen.json` von Hand übernehmen (auch in Beispielen und anderen Sätzen), danach dort löschen.
2. **Seine Rückmeldung zum Icon** und zur Länge des Intros, `FRAGEN.md` 13 und 14. Für das neue Icon muss er die App auf dem iPhone löschen und neu anlegen, das löscht
   dort den Lernstand: Anleitung am Ende von `FRAGEN.md`.
3. **Auf seinem iPhone ansehen lassen** (noch nie dort geprüft): Intro, Fahrt, Blättern, Nachtlicht, Tempo, Update, Offline, Anmeldung mit Abgleich. Danach die alte Szene löschen
   (Liste unten).
4. **Seine Antworten zu `FRAGEN.md`**, vor allem Punkt 9: welche Wahrzeichen er ersetzt haben will.
5. **Angekündigt, aber nur auf seinen Auftrag:** Kamerafahrt durch die Szene nach dem Intro (Anschluss: `nachIntro` in `src/intro/buehne.ts`). Weitere Ideen: `VORSCHLAEGE.md`.

## Git
- Gearbeitet wird auf `szene-qualitaet`, gleichauf mit `origin/main`. Der lokale Zweig `main` hinkt hinterher; veröffentlicht wird mit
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
