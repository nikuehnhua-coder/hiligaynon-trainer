# Stand und nächste Schritte

Stand: 2026-12-22, Ende der Sitzung. Regeln und Aufbau stehen in `CLAUDE.md`, das Konzept in `KONZEPT.md`.

## Nächster konkreter Schritt
1. Alles bis `8f84c42` ist seit 2026-12-22 **live** (mit seinem OK). Weitere Pushes auf `main` nur mit neuem OK.
2. Auf seinem iPhone prüfen lassen: neue Lektionen, Tab Vokabeln, Update, Offline, Anmeldung mit Abgleich.
3. Muttersprachler finden und den Prüflink schicken (Profil → Prüflink, `?review`): alle neuen Wörter und Sätze sind ungeprüft.

## Laufendes Projekt: Qualitäts-Upgrade der Gebäude (nach jeder Phase auf sein OK warten)
- **Phase 1 fertig (2026-12-22):** 40 Referenzfotos (`referenzen/fotos/`, nur lokal; Quellen in `referenzen/QUELLEN.md`),
  Leitfaden `STIL.md`, Katalog http://localhost:5173/katalog/ mit Plan für 30 Gebäude (`katalog/plan.ts`).
- **Phase 2 gezeichnet (2026-12-23), wartet auf sein OK:** Bahay na Bato aus Ziegel, Art-déco-Haus, Beton-Ladenhaus mit
  Sari-Sari-Store in `src/strasse/bauten/`, gemeinsame Bauteile in `teile.tsx`. Nur im Katalog, noch nicht in der App.
- Je Haus 315–375 Elemente statt der angepeilten 250: in Phase 4 unbedingt vorzeichnen und zwischenspeichern.
- **Phase 3:** übrige Gebäude in Gruppen von 5–6, danach die Wahrzeichen. **Phase 4:** Einbau in die Szenen, Leistung, Screenshots.
- Ohne gutes eigenes Foto: Pfandhaus, Mall, Hohlblock-Neubau, Kirche Cabatuan.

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
- Nicht auf echtem iPhone oder im Simulator geprüft (Xcode muss er im Bereich „iOS Simulator“ einrichten).
- Leistung: ein Bild hat rund 10.000 SVG-Elemente. Vor mehr Animation vereinfachen.
- Der vordere Straßenrand (Bürgersteig, Strand, Kai) wechselt zwischen zwei Halten hart in der Mitte.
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
