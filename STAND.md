# Nachtarbeit „Neuer Stil für alle Stationen“ (Zweig `neuer-stil`, nicht live)

- [x] Grundgerüst: Szene in Abschnitten, Vorladen, Tageszeit, Leben, Ladebildschirm, Uferübergänge, Vordergrund
- [x] Provinz-Bibliothek (`provinz.tsx`, `dorfleben.tsx`, `land.tsx`, Verzeichnis `stuecke.tsx`)
- [x] Linie 1 mit 7 Schulen; alle 21 Schulen gezeichnet (`schulen.tsx`, `schulen2.tsx`)
- [x] Linie 2 (`wz2.tsx`, `ort2.tsx`), eigene Strandszenen in `strandmotive.tsx`
- [x] Linie 3 (`wz3.tsx`, `ort3.tsx`), Hafen- und Flussszenen in `hafenmotive.tsx`, Kanlaon als eigene Ebene, Abendhimmel in Sipalay
- [x] Linie 4 (`wz4.tsx`, `ort4.tsx`)
- [x] Linie 5 (`wz5.tsx`, `ort5.tsx`), eigene Uferszenen (Fangtag, Netzkäfige, Kajaks, Zwillingsinseln, Lampenboot)
- [ ] App durchsehen, `VORSCHLAEGE.md`, `FRAGEN.md`
- [ ] Ordner `abnahme/`, Tests, Zusammenfassung

Ansehen: http://localhost:5173/strasse-prototyp/neu/?linie=1&halt=0 (auch `&zeit=21`). Baukasten für Wahrzeichen: `bauteile-wz.tsx`,
Kontaktbogen: `?wz=linie2&zoom=2`.

---

# Stand und nächste Schritte

Stand: 2026-12-23. Regeln und Aufbau stehen in `CLAUDE.md`, das Konzept in `KONZEPT.md`.

## Nächster konkreter Schritt
1. **Seine Entscheidung zum neuen Stil abwarten:** Er hat Bilder und Testversion von Jaro, Arevalo und Lapuz bekommen und wurde gefragt,
   ob der Stil auf alle Halte übertragen werden soll oder ob er erst Änderungen möchte. Ohne sein Ja nichts übertragen.
2. `main` bis `c37d562` ist seit 2026-12-23 **live** (Fahrplan nur mit Ortsnamen). Weitere Pushes auf `main` nur mit neuem OK.
3. Auf seinem iPhone prüfen lassen: neue Lektionen, Tab Vokabeln, Update, Offline, Anmeldung mit Abgleich.
4. Muttersprachler finden und den Prüflink schicken (Profil → Prüflink, `?review`): alle neuen Wörter und Sätze sind ungeprüft.

## Laufendes Projekt: neuer Stil für die ganze Straße
- **Alles liegt auf dem Zweig `neuer-stil` (nur auf dem Mac, nicht auf GitHub, nicht live).** Dort weiterarbeiten; nach `main` und
  damit online erst, wenn er es ausdrücklich will. Die App selbst zeigt weiter die alte Szene (`Szene.tsx`).
- Phase 1 und 2 (Fotos, `STIL.md`, Katalog, drei Vorzeige-Gebäude) sind fertig und von ihm gelobt.
- **Testversion Jaro → Arevalo → Lapuz fertig (2026-12-23), wartet auf sein OK:** `src/strasse/neu/`, fahrbar unter
  http://localhost:5173/strasse-prototyp/neu/ (`?halt=0|1|2`, `?still=1.5` = Kamera dazwischen, `?bild=…` = Einzelteile).
- Bausteine: `zeile.tsx` (Reihenhäuser zusammensetzen), `verbindungen.tsx` (Brandwand, Gasse, Mauer mit Tor, Anbau, Vordach, Arkade,
  Eckfassade), `fassade.tsx`, `laeden.tsx`, `ufer.tsx` (Übergänge), `hintergrund.tsx`, `SzeneNeu.tsx` (Ebenen werden nur verschoben).
- Was er wollte: Stadt fast geschlossene Häuserzeilen, Vorort gemischt, Provinz einzeln mit Abstand; Häuser individuell verbunden, Dachlinie
  lebendig; Masten und Bäume vor den Häusern. Alles andere (Jeepney, Straße, Wasser, Himmel, Menschen …) auf dem Niveau von `STIL.md`,
  Hintergrund ruhiger, Vordergrund und Wahrzeichen am detailliertesten. Uferwechsel fließend, mit durchgehendem Wasser.
- Geprüft: Typen, lint, Tests, Build, Browser-Abläufe. Fahrt im Browser auf dem Mac flüssig (60 Bilder/s, auch gebremst; 9.000 Elemente auf
  dem iPhone-Format, 14.500 am Desktop). Nicht auf einem echten iPhone geprüft.
- Haltabstand 700 statt 340 Einheiten: Das Nachbarschild ist auf dem iPhone im Stand nicht mehr zu sehen. Er weiß davon.
- **Nach seinem OK:** auf alle Halte übertragen, am besten Linie für Linie mit Bildern zwischendurch. Neuer Ort: Bild in `neu/wahrzeichen.tsx`
  (`WAHRZEICHEN_NEU`), Nachbarhäuser in `ORTE` (`neu/zeile.tsx`), Platz und Kamerasenkung in `PLATZ`/`TIEFE` (`neu/SzeneNeu.tsx`),
  Ufermotiv in `MOTIVE` (`neu/ufer.tsx`). Es fehlen: Wahrzeichen aller übrigen Orte, Provinz-Bebauung (Hütten, Felder), Fluss-Ufer,
  Uferwechsel (Liste unten), Abendhimmel Sipalay, Einbau in `Szene.tsx` samt Zeichnen nur der nahen Halte (Leistung bei 14+ Halten).
- Uferwechsel, die noch hart sind (er hat die Liste). Oft liegt ein Eskwelahan-Halt dazwischen, der das Ufer des Orts davor übernimmt. L1: La Paz–Mandurriao, Mandurriao–Arevalo. L2: Passi–Oton. L3: Bacolod–Talisay, Victorias–Cadiz,
  Cadiz–Sagay, Sagay–Bago, Bago–La Carlota, La Carlota–Himamaylan, Himamaylan–Kabankalan, Kabankalan–Sipalay, Sipalay–San Carlos,
  San Carlos–Escalante. L4: Roxas City–Panay, Panay–Pontevedra, Pilar–Mambusao, Sigma–Dao, Dao–Dumarao. L5: Barotac Nuevo–Dumangas,
  Dumangas–Anilao, Anilao–Banate, Banate–Barotac Viejo, Barotac Viejo–Ajuy, Concepcion–Sara, San Dionisio–Estancia, Estancia–Carles.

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
- **Mehr Animationen** (von ihm für später angekündigt): Leben auf der Straße, Wellen, Fahrt zwischen weiter entfernten Halten.

## Bekannte Probleme
- Angefangene (nicht fertige) Halte: Die Wörter sind innerhalb des Halts neu sortiert, deshalb zeigt der Halt weniger
  fertige Lektionen als vorher. Gelernte Wörter bleiben gelernt und werden nicht neu vorgestellt; fertige Halte bleiben fertig.
- `nutzung: "alltag"` bei den neuen Wörtern ist nur eine Annahme (Quelle ist von 1971), bis jemand sie geprüft hat.
- Nicht auf echtem iPhone oder im Simulator geprüft (Xcode ist da, aber noch kein iPhone-Simulator: muss er im Bereich „iOS Simulator“ einrichten).
- Leistung: ein Bild hat rund 10.000 SVG-Elemente. Vor mehr Animation vereinfachen.
- Der vordere Straßenrand (Bürgersteig, Strand, Kai) wechselt in der App zwischen zwei Halten hart in der Mitte (in der Testversion gelöst).
- Testversion als Claude-Link (https://claude.ai/artifact/BaRTRKgUru639GAvZ188UL) ist älter als Runde 9.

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
