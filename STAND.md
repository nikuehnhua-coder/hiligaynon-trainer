# Stand und nächste Schritte

Stand: 2026-12-25. Regeln stehen in `CLAUDE.md`, der Aufbau in `AUFBAU.md`, abgeschlossene Runden in `STAND-ARCHIV.md`.

## Reihenfolge der offenen Aufträge (vom 2026-12-25, jeden vollständig abschließen und veröffentlichen, dann den nächsten)
1. Lernen und Wiederholen: **fertig, live** → 2. `AUFTRAG.md` Bedienung: **fertig** → 3. `AUFTRAG-STAU.md` Stau in die App (OK liegt vor): **als Nächstes, noch kein Code dafür geschrieben** → 4. `AUFTRAG-INTRO.md` Ladebild, Logo, Intro, Wellen, Wischen → 5. `AUFTRAG-SCHIFFE.md` Schiffe und Häfen mit Vorbildern neu.

## Plan für den Einbau des Staus (durchdacht, noch nicht gebaut)
- `StauSzene` lädt neben `SzeneNeu`; fehlt sie oder stürzt sie ab, zeichnet eine eigene Fehlergrenze die normale `SzeneNeu`. Bei ausgeschaltetem Stau bleibt nur die neue Ordnung im Verkehr.
- Ereignisse (nur lesen): `lektionslog` ganz, `lernlog` erst ab dem letzten geschafften Halt. `halt` = erste Lektion eines Halts, nach der alle seine Wörter Karten haben (`erstelltAm`), oder
  die erste Grammatik (`g:`). Wiederholungen zählen nur an Tagen ohne Lektion. Fehler in der Abfrage abfangen, sonst stürzt die Startseite ab.
- Nach einer Lektion: zuerst den Stau von kurz vor der Lektion zeigen, dann `lektion()` bzw. bei einer Fahrt `stopp()` (ersetzt die 900 ms Wartezeit), mit Zeitgrenze.
- Kamerafahrt: Intro wartet über eine Sperre in `intro/buehne.ts`, bis `vorbereiten()` fertig ist; „heute schon gezeigt“ in `localStorage`. Die Szene darf dabei nicht neu gezeichnet werden (`memo`).
- Karte und Stile aus `strasse-prototyp/stau/` (`Seite.tsx`, `seite.css`) nach `src/strasse/stau/` holen, `WER` und `GROB` auch auf Englisch.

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
2. **Seine Rückmeldung zum Icon** und zur Länge des Intros, `FRAGEN.md` 13 und 14. Für das neue Icon muss er die App auf dem iPhone löschen und neu anlegen, das löscht
   dort den Lernstand: Anleitung am Ende von `FRAGEN.md`.
3. **Auf seinem iPhone ansehen lassen** (noch nie dort geprüft): Intro, Fahrt, Blättern, Nachtlicht, Tempo, Update, Offline, Anmeldung mit Abgleich. Danach die alte Szene löschen
   (Liste unten).
4. **Seine Antworten zu `FRAGEN.md`**, vor allem Punkt 9: welche Wahrzeichen er ersetzt haben will.
5. **Stau in die App bringen: OK liegt vor** (`AUFTRAG-STAU.md`). Zu tun: `StauSzene` statt `SzeneNeu` in `Strassenpfad.tsx`, Ereignisse aus `lektionslog` und `lernlog` (Tag aus dem Eintrag,
   nie aus Zeitstempeln) an `berechneStau` geben, drei Schalter im Profil, englische Texte, Vorlauf der Kamerafahrt an `spielen({ bereit })` hängen wie in `Seite.tsx`.
   Dabei `overflow-x: clip` von `.buehne` nach `#root` verlegen (iOS schneidet sonst den Himmel ab) und die `html:has(#intro…)`-Regeln nach dem Intro entfernen (sonst Ruckler).
6. Weitere Ideen: `VORSCHLAEGE.md`.

## Git
- Gearbeitet wird auf `szene-qualitaet`; der Stau darin ist noch nicht in `origin/main`. Pushen ist unbedenklich, weil die App ihn nicht einbindet (Prüfung: `grep -rl 'SUNRISE TOURS' dist` findet nichts). Der lokale Zweig `main` hinkt hinterher; veröffentlicht wird mit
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
- Weitere Grammatik-Halte aus *Hiligaynon Lessons*, soweit noch nicht abgedeckt.
