# Stand und nächste Schritte

Stand: 2026-12-29. Regeln stehen in `CLAUDE.md`, der Aufbau in `AUFBAU.md`, abgeschlossene Runden in `STAND-ARCHIV.md`.

## Nachtauftrag 2 (2026-12-28/29)
Auftrag mit Messwerten: `auftraege-archiv/AUFTRAG-NACHT-2.md`, selbst Entschiedenes: `FRAGEN.md` 35 und 36. Zurück ginge es mit dem git-Tag `vor-nacht-2` (nur auf seinem Mac).
- **Wischen** ohne Hänger beim Nachladen, **Boote, Leinen, Fahnen, Wäsche** schaukeln weich, **Startanimation** beginnt hell und läuft auf dem Grafikchip, **Profil-Kopfzeile** steht fest.
- **Klänge in der ganzen App**, passend zur Musik, dazu Umgebung je Halt. Drei Schalter (Klänge, Musik, Umgebung), alles zum Anhören auf `…/?musik`. Aufbau: `AUFBAU.md`.
- **Kleinigkeiten:** Suche, neue Wörter aus Sets, Sprache beim ersten Start, Erinnerung an die Sicherung, 138 englische Bedeutungen (`data/ENGLISCH-GEGLAETTET.md`), Himmel über dem Lektionsende, drei Bildfehler.
- **Nachgebessert am 29.12. vormittags** (von ihm gemeldet): Der Jeepney blieb nach dem Wischen am Bildschirm stehen und sprang dann weg; der Stau tauchte auf dem Rückweg verspätet auf. Beides behoben, neuer Test `wischen.mjs haften`.
- **Messseite** auf dem Handy: `…/?messen`, vom Homescreen über Profil → Zahnrad → Straße.
- **Nicht geprüft:** echtes iPhone, echtes Android, wie die Klänge wirklich klingen. Der Start ist, wenn die App noch im Speicher lag, rund eine halbe Sekunde länger als vorher.
- **Gemessen:** in Ruhe etwas mehr als vorher (Last 5,2 → 6,4 %, Speicher 385 → 410 MB, am Mac), Obergrenzen eingehalten. Ob das iPhone kühl bleibt, muss er bestätigen.
- **Übersprungen:** Aufnahmen der Muttersprachlerin, in `audio-eingang/` lag keine Datei `hiligaynon-review-….txt`. Was beim ersten Mal zu beachten ist, steht in Block 7 des Auftrags (erst in einer Kopie testen, erwartete Zahlen, napulo und gihapon nicht ändern).

## Schaffnerin 2 und Musik (2026-12-28)
Auftrag: `auftraege-archiv/AUFTRAG-SCHAFFNERIN-2.md`, selbst Entschiedenes: `FRAGEN.md` 32 und 34. Alles live.
- **Schaffnerin** (Arbeitsname Maymay): steht in der Einführung fest an einer Stelle, bewegt sich weich, zeigt und schaut richtig, neu gezeichnet, danach auf seinen Wunsch Mund (schmaler, saubere Winkel, bleibt beim Reden am Platz) und Körper (zierlich, Oberkörper schmaler als der Kopf) überarbeitet; Linientext fest „von Panay bis Negros Occidental“ (sein Wortlaut); alt und neu nebeneinander auf `…/?schaffnerin`. Regeln: `STIL.md` 36.
  Noch nicht zufrieden: Beim Zeigen zur Straße ist der Finger klein gegen die Scheine; auf 320 Pixel breiten Handys ist die Blase schmal und hoch. Ihre Sätze hat noch keine Muttersprachlerin geprüft (Liste in `FRAGEN.md` 32).
- **Musik ist in der App** (seit 2026-12-28, sein Auftrag): Auf der Straße läuft „Morgens am Kai“ (Fassung „Mit Schwung“), und solange die Schaffnerin da ist, ihr Thema: die ersten 8 Takte von „Mangoschatten“ als Schleife (19 s).
  Gewechselt wird auf dem nächsten halben Takt über einen kurzen Überleiter aus Ukulele und Marimba, „Morgens am Kai“ geht danach am Anfang eines Teils weiter. Aufbau: `AUFBAU.md` („Musik“). Eigener Schalter „Musik“ in den Einstellungen, von Anfang an ein.
  Still in Lektionen, auf anderen Tabs, im Hintergrund, bei „Gerade kein Ton“ und wenn 5 Minuten niemand etwas berührt. Beginnt erst nach der ersten Berührung (Vorgabe der Browser). Last und Speicher: kein messbarer Unterschied.
  **Sein Urteil zum Klang, nicht mehr anrühren:** Ukulele „super“, Marimba aus „Mangoschatten“, Pfeifen „cool“; nur eine Melodie zugleich, einfache Griffe, Übergänge nie erzwungen.
  Klingen die Möwen noch unecht: echte, frei nutzbare Aufnahme vorschlagen (Download nur nach seinem OK).
- **Nicht geprüft:** echtes iPhone (Simulator ja) und Android, wie die Musik klingt, vor allem die Übergänge.

## Nachtauftrag (2026-12-28)
Auftrag: `auftraege-archiv/AUFTRAG-NACHT.md`, selbst Entschiedenes: `FRAGEN.md` 30 bis 34. Alles live: Zahlen beim Wiederholen (draußen und drinnen gleich), Schreiben fest über der Tastatur, erste Schaffnerin, ruhigere Startanimation.
Was iOS vor dem ersten Bild selbst macht: `MAENGEL.md`.

## Leistung und Stabilität (2026-12-26)
Auftrag mit allen Messwerten: `auftraege-archiv/AUFTRAG-LEISTUNG.md`, Entscheidungen: `FRAGEN.md` 28, Technik: `AUFBAU.md` („Puls“, „Nach einem Neustart“). Zurück ginge es mit dem git-Tag `vor-leistung`.
- Schnelle Linienwechsel stürzen nicht mehr ab, Wischen ruckelt auch stark gebremst nicht, in Ruhe braucht die Szene einen Bruchteil und schläft nach 40 s ein. Nach einem Neuladen geht es am selben Ort und in derselben Lektion weiter.
- `tests/ablauf/grenzen.mjs` hält das fest (Teil von `npm run ablauf`). Neue Regel in `STIL.md` 12: Bewegtes und Unbewegtes getrennt zeichnen.
- **Bestätigt am echten Handy** (Nikolas, 26.12.): läuft viel besser und bleibt kühl. Das muss so bleiben, also nach jeder Änderung an der Szene `grenzen` und `tests/leistung.mjs`.
- **Nachtrag (27.12.):** `auftraege-archiv/AUFTRAG-NACHTRAG.md`. Wischen schließt nahtlos an (das Tempo von damals gilt nicht mehr, siehe Nachtauftrag 2); „Stau ansehen“ ohne leeres Bild und ohne Schnitt; Wasser und Boote leben weiter, wenn der Finger liegt;
  Anmeldecode mit gewöhnlicher Tastatur. Dabei gefunden und behoben: leere Stellen beim Wischen bei vollem Rechner und eine zu weit hinausrutschende Straße an den Linienenden. Bekannte Grenze: Wischt man auf einem sehr langsamen Gerät fünfmal in gut einer Sekunde, wartet die Straße kurz, bis der nächste Halt gezeichnet ist.
- **Später möglich:** fertige Halte als Bilder. Brächte vor allem weniger Speicher und schnelleren Aufbau; die Last in Ruhe ist schon klein.

## Noch offen aus früheren Runden (Einzelheiten: `STAND-ARCHIV.md`)
- **Es gibt noch keine Aufnahme.** Hör-Modus, Höraufgaben und Lautsprecher erscheinen von selbst, sobald Dateien von ihr eingearbeitet sind. Nie geprüft: echtes Mikrofon, echte Stimme, Teilen-Menü mit großen Dateien,
  das Veröffentlichen echter Töne in den Zweig `ton`.
- Fotos: Die Erlaubnis galt immer nur für den jeweiligen Auftrag; für weitere braucht es ein neues OK.

## Nächste Schritte
1. **Dateien seiner Freundin einarbeiten**, sobald er „Arbeite die Dateien ein“ schreibt: Ablauf in `PRUEFEN.md`. Vorher Block 7 in `auftraege-archiv/AUFTRAG-NACHT-2.md` lesen. Beim ersten Mal genau hinsehen, die Grenzwerte der technischen Prüfung (`src/ton.ts`) kennen noch keine echte Stimme.
2. **Neues Icon auf sein iPhone:** Dafür muss er die App auf dem iPhone löschen und neu anlegen, das löscht dort den Lernstand: Anleitung am Ende von `FRAGEN.md`.
   Lohnt sich doppelt: Alte Symbole behalten ihr altes Startbild (oder haben keins), der helle Übergang ins Intro kommt erst mit dem neuen Symbol.
3. **Auf seinem iPhone ansehen lassen** (Tempo und Wärme hat er am 26.12. bestätigt): Wischen und „Stau ansehen“ nach dem Nachtrag, Anmeldecode, Intro, Fahrt, Nachtlicht, Update, Offline, Abgleich. Danach die alte Szene löschen
   (Liste unten).
4. **Seine Antworten zu `FRAGEN.md`**, vor allem Punkt 17.
5. **Seine Meinung:** Name der Schaffnerin, Musik, Klänge und ihre Lautstärke (`FRAGEN.md` 32, 34 und 35).
6. Weitere Ideen: `VORSCHLAEGE.md`.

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
