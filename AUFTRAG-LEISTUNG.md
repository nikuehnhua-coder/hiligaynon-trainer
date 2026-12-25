# Auftrag: Leistung und Stabilität

Von Nikolas am 2026-12-25 geschickt (Wortlaut, nur als Checkliste gesetzt). **Erst anfangen, wenn der Feinschliff (`AUFTRAG-FEINSCHLIFF.md`) mit Block 4b vollständig fertig, geprüft und veröffentlicht ist.**

Er schläft, keine Fragen stellen. Alles ist freigegeben. Im Zweifel eine sinnvolle Entscheidung treffen, in `FRAGEN.md` schreiben, weitermachen.

## Vorab
- [x] Diesen Auftrag sofort vollständig als Checkliste in `AUFTRAG-LEISTUNG.md` speichern, dann mit dem Feinschliff weitermachen.
- [x] Direkt vor dem Start: `CLAUDE.md`, `STAND.md`, die passenden Abschnitte in `AUFBAU.md` und `PRUEFEN.md` und diese Checkliste neu lesen, nicht auf das Gedächtnis verlassen.
- [x] Den fertigen Feinschliff mit einem git-Tag „vor-leistung“ sichern.
- Ziel ist eine App, die man veröffentlichen könnte: flüssig, kühl und stabil auf möglichst jedem Handy, iPhone und Android, nicht auf ein bestimmtes Gerät zugeschnitten.
- Am Aussehen ändert sich nichts. Noch keine Halte in fertige Bilder umwandeln, das kommt viel später. Lernstand bleibt erhalten, Tests bleiben stumm.

## Was ihm auffällt
- Tippt er schnell zwischen den Linien hin und her, hängt sich die App manchmal ganz auf: schwarzer Bildschirm und eine Meldung, dass die Seite nicht mehr funktioniert.
- Im milderen Fall steht kurz ein grüner Bildschirm da, dann landet er wieder auf Linie 1.
- Schnelles Wischen zwischen den Halten ruckelt stark.
- Das Handy wird bei längerer Benutzung heiß, auch ein neueres.

## Schon gemessen (Fassung ae49a1a, Chromium, 390×844 bei dreifacher Auflösung, bitte selbst nachprüfen)
- Rund 13.500 Teile im Dokument je Szene. Beim Linienwechsel stehen zwei ganze Szenen gleichzeitig (`Linienwechsel` in `Strassenpfad.tsx`).
- 24 schnelle Linienwechsel: Speicher des Seitenprozesses von etwa 480 auf 1.070 MB, Knoten von 15.000 auf 149.000. Nach erzwungenem Aufräumen wieder etwa 350 MB. Es ist also vor allem Müll, der schneller entsteht, als er abgeräumt wird. Safari auf dem iPhone beendet Seiten bei zu viel Speicher.
- Welche Linie und welchen Halt er ansieht, steht nur im Arbeitsspeicher (`linieWahl`, `haltWahl`). Nach einem Neuladen ist es weg.
- In Ruhe etwa 20 % Last auf dem Hauptfaden. Rund 30 Animationen auf Linie 1, etwa 150 auf Linie 4, viele davon außerhalb des Bildes.

## 1. Messen
- [ ] Ein wiederholbares Messskript bauen für: 100 schnelle Linienwechsel, 50 schnelle Wische hin und her, 10 Minuten in Ruhe, Wechsel zwischen den Tabs, eine Lektion und zurück. Es misst Speicher, Knoten, laufende Animationen, Last in Ruhe und die längsten Hänger, auch mit viermal gebremstem Prozessor.
- [ ] Zuerst den fertigen Feinschliff messen und die Werte aufschreiben. Auch in WebKit messen und, soweit möglich, den Speicher der Seite im iPhone-Simulator, denn Safari verhält sich anders als Chromium.

## 2. Abstürze beim Linienwechsel
- [ ] Bei schnellem Tippen wird nur die zuletzt gewählte Linie gezeichnet. Angefangene Szenen werden sofort abgebrochen und restlos freigegeben: Zeichenaufträge, Zeitgeber, Animationen, Beobachter, Verweise.
- [ ] Die alte Szene steht höchstens als leichtes, ruhiges Bild da, bis die neue bereit ist, nie zwei volle Szenen mit laufenden Animationen.
- [ ] Der Knopf reagiert trotzdem sofort, und die gewählte Linie ist gleich markiert.

## 3. Nach einem Neustart weitermachen
- [ ] Die App merkt sich angesehene Linie, Halt und Tab. Lädt das Handy die Seite neu, ist er wieder genau dort, ohne Intro. Beim normalen Öffnen am nächsten Tag beginnt sie wie bisher beim Jeepney.
- [ ] Prüfen, was mit einer angefangenen Lektion passiert, wenn die Seite mittendrin neu lädt. Bereits gegebene Antworten dürfen nicht verloren gehen.
- [ ] Stürzt die Seite kurz hintereinander zweimal ab, startet sie in einer sparsamen Ansicht statt in einer Schleife.

## 4. Hitze
- [ ] Was nicht im Bild ist, steht still, auch auf den Nachbarhalten. Ist die App im Hintergrund, liegt eine Lektion oder ein Fenster darüber oder ist die Szene weggescrollt, ruht alles.
- [ ] Animationen so bauen, dass das Handy dafür nicht neu zeichnen muss. Gezielt teure Dinge suchen: Filter und Mischungen auf großen Flächen, bewegte Teile mitten in großen Zeichnungen, zu viele oder zu große eigene Ebenen, Arbeit in jedem einzelnen Bild.
- [ ] Fasst man das Handy eine Weile nicht an, wird die Szene ganz sanft ruhiger. Bei der ersten Berührung lebt sie wieder.

## 5. Wischen
- [ ] Der Nachbarhalt ist fertig gezeichnet, bevor man ihn braucht. Während der Bewegung wird nichts Großes gezeichnet, gelöscht oder berechnet.
- [ ] Beim schnellen Wischen über viele Halte darf ein Halt kurz einfacher erscheinen, aber nie leer sein und nie stocken.

## 6. Sich dem Gerät anpassen
- [ ] Merkt die App, dass es auf einem Gerät dauerhaft zäh wird, schaltet sie von selbst Stück für Stück kleine Nebenanimationen ab. Es darf nicht ärmlich aussehen und nicht hin und her springen. Starke Geräte zeigen alles.

## 7. Damit es so bleibt
- [ ] Feste Obergrenzen festlegen und als kurzen Test in die normale Prüfung aufnehmen, höchstens zwei Minuten, damit spätere Zeichnungen die App nicht wieder langsam machen.
- [ ] Neue Regel in `STIL.md`: Bewegtes und Unbewegtes wird immer getrennt gezeichnet. So können fertige Halte später in Bilder umgewandelt werden. Bestehendes jetzt nicht dafür umbauen.

## Ziele
- [ ] 100 schnelle Linienwechsel ohne Absturz. Zehn Sekunden danach ist der Speicher ungefähr wieder beim Ausgangswert, und auch dazwischen wächst er nicht immer weiter.
- [ ] Wischen mit viermal gebremstem Prozessor ohne sichtbaren Hänger, möglichst nichts über 50 Millisekunden.
- [ ] Last in Ruhe höchstens ein Viertel von jetzt.
- [ ] Start der App nicht langsamer als vorher.
- Wird ein Ziel nicht erreicht: ehrlich den gemessenen Wert aufschreiben und woran es liegt.

## Prüfen und Abschluss
- [ ] Volles Programm: Update-Weg, Lernstand, alle Abläufe, Simulator in Safari und vom Homescreen, dazu die Größe eines üblichen Android-Handys.
- [ ] Vergleich vorher und nachher: Alle Halte sehen gleich aus, tags und nachts. Bewegungen im Bild laufen wie vorher.
- [ ] Getrennt vom Feinschliff veröffentlichen. Geht etwas nicht sauber, lieber nur die sicheren Teile veröffentlichen und den Rest auf dem Zweig lassen.
- [ ] Notizen aktualisieren, Auftrag ins Archiv.
- [ ] Bericht kurz und ohne Fachsprache: eine kleine Tabelle mit vorher und nachher, was er morgen an zwei echten Handys testen soll und was eine Umwandlung in Bilder nach diesen Messungen noch bringen würde.

## Protokoll

- **26.12., Ausgangswerte** (Tag `vor-leistung`, `tests/leistung.mjs`, Chromium 390×844): 100 schnelle Linienwechsel: Speicher 472 → 2264 MB, 10 s danach 2069, Knoten 13.500 → 947.000, längster Hänger 200 ms. Wischen vierfach gebremst: ruhig längster 67 ms, schnell 83 ms, 49 Bilder über 50 ms. Tabs und Lektion: 471 → 835 MB. WebKit, 30 Wechsel: 445 → 794 MB, längster Hänger 176 ms. In Ruhe (mit Grafikchip, gleicher Prozessortakt, `GPU=1`): Seite 21 % (nachts 17), Hauptfaden 16,5 % (12,9), Grafik 5,3 % (8,3).
- Woher die Last in Ruhe kam: kleine Bewegungen mitten in großen Zeichnungen (Räder, Boote, Dampf, Schritte) bauen 60-mal je Sekunde das ganze Bild neu auf. Dazu ein unsichtbares Abendlicht über dem Meer, das der Grafikchip immer mitmischte.
- Gebaut: gemeinsamer Puls (`neu/puls.ts`), Räder und Flügel als eigene Ebenen (`neu/fahrend.tsx`), Linienwechsel zeichnet nur die zuletzt gewählte Linie und lässt sich abbrechen.
- Der Mac-Bildschirm ist seit etwa 0:50 Uhr gesperrt; WebKit-Tests brauchen dann den Mausausgleich in `tests/stumm.mjs`.
