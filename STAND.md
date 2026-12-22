# Stand und nächste Schritte

Stand: 2026-12-22. Regeln und Aufbau stehen in `CLAUDE.md`.

## Straßen-Ansicht: seit 2026-12-22 live als Lernen-Tab
Er wollte sie „richtig in der App und anwendungsbereit“. Eingebaut in `src/Strassenpfad.tsx` + `src/strasse/`,
mit echtem Fortschritt, Lektionen, Grammatik-Halten, Einstufungstest, Wiederholen und Fahrt nach jeder
geschafften Lektion. Noch auf seinem iPhone prüfen lassen (Flüssigkeit, Offline).

### Runde 6 (2026-12-22): kleinere Verbesserungen
- „Weiß ich nicht“ beim Tippen und bei Auswahl (Lektion und Wiederholen, Esc): zählt als falsch/„Nochmal“.
- Wiederholen-Zähler zählt Karten, die in dieser Sitzung wiederkommen, sofort mit (`faelligAnzahl`).
  Der Lektionsbalken war schon ehrlich (falsche Wörter hängen hinten an).
- Abschluss: Horizontlinie unter der Sonne statt dünnem Rand.
- Desktop ab 900 px: Startseite zweispaltig (Halt links, Statistik und nächste Halte rechts), Lektionen und
  Wiederholen als kompakte Einheit mit größerer Karte und Tastenhinweisen, Profil zweispaltig, Wörterbuch
  breiter. iPhone unverändert.
- Cabatuan: Kirche klar aus Backstein (`Ziegel`, `Nische`, `Pilaster` in `wz-teile.tsx`).
- Abnutzung (`src/strasse/abnutzung.tsx`): Risse, Flicken, Schlaglöcher, Pfützen, Kanaldeckel, Wasserflecken,
  abgeblätterte Farbe, Moos, Rost, Dachflicken, verblasste schiefe Schilder, Plane, Behelfs-Vordach,
  bunte Plastikstühle; Patina an Wahrzeichen. **Nur an Jaro, Arevalo, Mambusao** (`"patina": 1` in
  `orte.json`). Für alle Orte: `PATINA_STANDARD` in `szenen.ts` hochsetzen. Wartet auf seine Rückmeldung.
- Bilder: `strasse-vergleich/runde6/`.

### Verlauf
Letzter Commit: `b43fd90` (Runde 4). Gebaut:
- durchgehende Welt mit Parallax
- Fahrt zum nächsten Halt mit Motorruckeln, drehenden Rädern und Abgas
- Halte Jaro, Molo, Eskwelahan (Schule), Arevalo (Küste), Mambusao (Provinz-Test)
- Zonen Stadt/Vorort/Provinz und Küste nach `orte.json`
- Größenverhältnisse abgestimmt
- Nachbargebäude wiederholen sich nie
- Halt per Link wählbar (`?halt=Ortsname`)

Runde 5 (2026-12-21): Farbe und Klarheit. Feste Palette, Licht von rechts, Helligkeitsebenen, aufgeräumt
(Symbole statt Mini-Schrift, weniger Kabel/Wimpel, Detailhierarchie), Jeepney 15 % kleiner und ruhiges
Tuckern. Vorher/Nachher in `strasse-vergleich/runde5-*` (Übersicht: `runde5.html`).
Er hat Palette B (gedeckt satt) gewählt; sie ist jetzt die einzige. Testversion mit Jaro, Arevalo,
Mambusao als privater Claude-Link: https://claude.ai/artifact/BaRTRKgUru639GAvZ188UL
(bauen mit `ZIEL=<ordner> npx vite build --config strasse-prototyp/testversion/vite.config.ts`; ohne
Datenbank und Abgleich). 2026-12-21: alle 36 fehlenden Wahrzeichen der Linien 1–4 gebaut (nach den alten
Motiven), Testversion mit Halt-Auswahl für alle Orte aktualisiert.

Offen bzw. angekündigt:
- **Seine Rückmeldung zur Küsten-Einordnung**. Unsichere Fälle:
  - Linie 1: Molo, La Paz, City Proper
  - Linie 2: Miag-ao
  - Linie 3: Bacolod, Talisay, Silay, Victorias, Bago, Himamaylan
  - Linie 4: Panay, Pontevedra
- **Animationen kommen später** (er hat das so gesagt): z. B. Leben auf der Straße, Wellen, Fahrt zwischen
  weiter entfernten Halten.
- ~~Fließender Übergang zwischen zwei Halten~~: erledigt 2026-12-21 (`zoneZwischen` in `strassenzug.ts`).
  Häuserzeile und hintere Reihe mischen die Zonen jetzt allmählich. Der vordere Straßenrand (Bürgersteig
  bzw. Graben) wechselt noch in der Mitte. Wartet auf seine Rückmeldung.
- Wahrzeichen für alle übrigen Orte (bisher nur 5). Arevalo-Kirche und Mambusao-Bambushain sind frei gestaltet.
- Mambusao ist nur ein Provinz-Test. Sobald Linie 2 gebaut wird, liefern San Joaquin, Buenavista und
  Nueva Valencia echte Provinz-Halte.
- Leistung beobachten: Ein Bild hat rund 10.000 SVG-Elemente. Vor dem Einbau in die App und vor mehr
  Animation vereinfachen (z. B. Ebenen außerhalb des Bildes nicht zeichnen).
- Danach: Übernahme in die App statt des vertikalen Pfads, nur mit seiner Freigabe.

## Karte (`karte-prototyp/`): auf Eis seit 2026-12-18
Letzter Stand: Commit `7ef7833`, Relief-Varianten A/B aus SRTM. Er hat keine Variante gewählt.
Nur wieder aufnehmen, wenn er danach fragt.

## Aufgeschoben (nur auf seinen Wunsch starten, jeweils erst Entwürfe zeigen)
- **Startanimation beim Öffnen der App.** Drei Entwürfe hat er abgelehnt: Jeepney fährt ein,
  Sonnenaufgang über der Bucht, Straße zeichnet sich in die Karte. Bei Bedarf neue Ideen vorschlagen,
  am besten im Stil der Straßen-Ansicht.
- **Lese-Station:** Texte und Dialoge aus *Hiligaynon Lessons*.
- **Eigene Wörter hinzufügen:** z. B. unterwegs Gehörtes.
- **Review-Modus für Muttersprachler:** per Link öffnen, Wort für Wort ✓ / ✗ / „wir sagen eher: ___“, Audio
  aufnehmen, Ergebnis als Datei exportieren und wieder importieren.
- **Testmodus „Hören“:** sobald mehr Audio existiert. Bisher gibt es etwa 50 Aufnahmen.
- **Affix-Übersicht:** mag-, nag-, ga-, ma-, -on, -an, i- … mit Beispielen.

## Inhalte
- Stufe 5 (Linie 5, Soccsksargen) hat noch keine Wörter.
- Grammatik: 20 Halte (g1–g20), verteilt auf Linie 1–3 und einer auf Linie 4. Weitere Halte entstehen aus *Hiligaynon Lessons*
  (Verben und Fokus: mag-/nag-/ga-, -on/gin-, -an, i-, maka-, Imperativ), sofern noch nicht abgedeckt.
- Pfad weiter ausbauen, soweit die Quellen reichen. Nichts erfinden.
