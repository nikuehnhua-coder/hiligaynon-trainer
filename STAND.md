# Stand und nächste Schritte

Stand: 2026-12-22, Ende der Sitzung. Regeln und Aufbau stehen in `CLAUDE.md`.

## Nächster konkreter Schritt
1. **`KONZEPT.md`** (Lektionen mit Sätzen, Tab „Vokabeln“, 300 neue Wörter, neue Linie) wartet auf sein OK. Vorher nichts bauen.
2. Qualitätskontrolle ist committet; veröffentlicht wird sie erst mit seinem OK (Push auf `main`).
3. Danach auf seinem iPhone prüfen lassen: Statusleiste, kein Zoom, Tastatur, Update, Offline.

## Qualitätskontrolle (2026-12-22)
Behoben: Zoom und seitliches Verschieben, türkiser Streifen oben, Tastatur und Antwort-Blatt verdecken nichts,
Serie/Tagespunkte über Zeitzonen (`src/lerntag.ts`), Absturz nach Sicherung laden, automatisches Update
(`src/aktualisierung.ts`), Tippen (anderes Wort ist kein Tippfehler), lange Wörter, Kontraste, doppeltes Speichern.
Nicht geprüft: echtes iPhone, echte Anmeldung mit Abgleich.

## In dieser Sitzung erledigt
**Live:** Straßen-Ansicht als Lernen-Tab, alle 36 Wahrzeichen der Linien 1–4, Runden 6–8 („Weiß ich nicht“,
Desktop-Layouts, vertiefter Stil, Fahrt mit Rauch, Berge, Abnutzung an allen Halten, Kai an Hafenorten).

**Runde 9, ebenfalls live:**
- Straßenabnutzung durchgehend bis über den linken Rand (Linien 2–4) und dezenter.
- Neue Boote (`boote.tsx`): Kutter, Frachter, Fähre, Bangka. Wasser und Boote nur noch vorn (`vorne.tsx`);
  dafür 13 Orte umgebaut: Lapuz, Mandurriao, Guimbal, Buenavista (Aussichtspavillon, frei gestaltet), Cadiz
  (jetzt Kai), Sagay, Bago, Himamaylan, Sipalay, San Carlos, Escalante, Pilar, Dao.
- Lange Liniennamen am Jeepney werden nicht mehr abgeschnitten.
- Lektionsende: neue Sonne über dem Meer (`Sonne.tsx`; er hat „Option A“ gewählt). Die verworfene
  Hügel-Variante liegt in Commit `eae19c9` (`strasse-prototyp/entwuerfe/Sonnen.tsx`).
- Bilder: `strasse-vergleich/runde9/`.

## Offen
- **Desktop-Startseite neu ordnen: auf später verschoben**, er findet beide Entwürfe „erstmal gut“.
  A = Strecke als waagrechter Fahrplan, darunter breite Karte (meine Empfehlung); B = drei gleich hohe Spalten.
  Ansehen: `/strasse-prototyp/entwuerfe/?layout=a` bzw. `b`. Einbau in `Strassenpfad.tsx`/`strasse.css` nur ab
  900 px, iPhone unverändert; danach Screenshots in 1280/1600/1920 px. Beim Einbau auch die Fälle prüfen, die
  der Entwurf nicht zeigt: Fahrt, keine fälligen Karten, Linienende, „Zurück zum Jeepney“, Englisch.
- **Mehr Animationen** (von ihm für später angekündigt): Leben auf der Straße, Wellen, Fahrt zwischen weiter
  entfernten Halten.

## Bekannte Probleme
- Desktop-Startseite (live): „Einstufungstest“ halb hinter der unteren Leiste, Spalten ungleich hoch, nächster
  Halt doppelt. Lösen beide Entwürfe.
- Nicht auf echtem iPhone geprüft: Runde 9, Flüssigkeit, Offline, Gummiband am Szenenrand.
- Leistung: ein Bild hat rund 10.000 SVG-Elemente, im Browser-Bereich ca. 31 Bilder/s bei der Fahrt. Vor mehr
  Animation vereinfachen.
- Der vordere Straßenrand (Bürgersteig, Strand, Kai) wechselt zwischen zwei Halten hart in der Mitte.
- Testversion als Claude-Link (https://claude.ai/artifact/BaRTRKgUru639GAvZ188UL) ist älter als Runde 9.

## Frühere Runden
Runden 1–5: Straßen-Ansicht als Prototyp mit Parallax, Zonen, Baukasten-Häusern, Fahrt und fester Palette
(gedeckt satt). Details im Git-Verlauf.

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
