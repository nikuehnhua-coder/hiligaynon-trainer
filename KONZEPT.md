# Konzept: Lektionen mit Sätzen, Tab „Vokabeln“, mehr Wörter

Stand 2026-12-22, nur noch zum Nachlesen; was heute gilt, steht in `CLAUDE.md`. **Umgesetzt** (OK von Nikolas am 2026-12-22). Abweichungen: 585 statt 300 neue Wörter, Linie Nord-Iloilo
mit 13 statt 7 Halten, neue Wörter nicht in alte Halte einsortiert, damit bestehender Fortschritt nichts verliert.

## 1. Neue Lektionen
- **8–10 neue Wörter** statt bis zu 14. Jeder Halt behält genau seine heutigen Wörter, hat aber mehr und kürzere
  Lektionen. Gesamt: rund **150 statt 102 Lektionen**; mit 300 neuen Wörtern etwa 185.
- Immer Deutsch/Englisch → Hiligaynon. Einziger Schalter: **Multiple Choice** oder **Tippen**, wird gemerkt.
- „Weiß ich nicht“ gibt es bei jeder Aufgabe, neu auch in den Grammatik-Halten.

### Beispiel: Mandurriao – Essen, Lektion 1
Bekannt sind hier: Begrüßung, Grundwörter, Zahlen, Grammatik g1 (Satzbau) und g2 (Fragen, Nein sagen).
Neue Wörter: *kan-on, tubig, isda, manok, karne, mangga, kape, pagkaon, manamit*.

**Phase 1: Kennenlernen (3 Pakete à 3 Wörter, ca. 18 Aufgaben)**

| Schritt | Multiple Choice | Tippen |
|---|---|---|
| Zeigen | „kan-on – (gekochter) Reis“, ebenso tubig, isda | gleich |
| Direkt abfragen | „Wasser“ → tubig / isda / kan-on / salamat | „Wasser“ → `tubig` |
| Nach allen 3 Paketen | alle 9 gemischt, falsche kommen wieder | gleich |

**Phase 2: Lückensätze (ca. 5 Aufgaben)**

| Aufgabe | Lösung | Herkunft |
|---|---|---|
| Das Essen ist lecker. – „Manamit ang ____.“ | pagkaon | *Hiligaynon Lessons*, wörtlich |
| Was ist das? – Das ist Wasser. – „Ano ini? – ____ ini.“ | Tubig | Muster aus dem Lehrbuch („Lapis ini.“), Wort getauscht |
| Das da ist Fisch. – „____ ina.“ | Isda | Muster, Wort getauscht |
| Der Fisch ist lecker. – „____ ang isda.“ | Manamit | Muster, Wort getauscht |

**Phase 3: Ganze Sätze (ca. 4 Aufgaben)**

| Deutsch | Lösung | Multiple Choice: Bausteine |
|---|---|---|
| Das Essen ist lecker. | Manamit ang pagkaon. | ang · pagkaon · manamit · *si* |
| Das ist Kaffee. | Kape ini. | ini · kape · *ina* |
| Die Mango ist klein. | Gamay ang mangga. | mangga · gamay · ang · *ako* |
| Was ist das da? | Ano ina? | ina · ano · *sin-o* |

Beim Tippen zeigt die Antwort Wort für Wort, was falsch war: „Manamit **~~si~~ ang** pagkaon.“ Akzente, Groß-/
Kleinschreibung, Satzzeichen, e/i und o/u sind egal. Die andere erlaubte Reihenfolge zählt auch als richtig.

Alle Sätze mit getauschtem Wort stehen auf `vertrauen: "niedrig"`, bis ein Muttersprachler sie bestätigt.

**Einschränkung am Anfang:** Bis Mandurriao sind nur sehr einfache Sätze möglich. „Kinahanglan ko asin“ oder
„Gusto ko magkaon“ brauchen Grammatik, die heute erst auf Linie 2 kommt (g8).

## 2. Sätze als Daten
- Eigene Dateien mit fester ID, Wort-IDs, nötigen Grammatik-Halten, Schwierigkeit, Quelle, `vertrauen`,
  `muttersprachler_geprueft`.
- Vorrat aus den Quellen: ca. 950 Beispielsätze im Motus-Wörterbuch, ca. 230 Sätze in den Grammatik-Halten, dazu die
  Übungen und Texte im Lehrbuch. Brauchbar ist nur ein Teil, weil jedes Wort schon bekannt sein muss.
- Der Build bricht ab, wenn ein Satz ein Wort oder eine Grammatik benutzt, die an der Stelle noch fehlt.
- Bei mehreren passenden Sätzen gewinnt der mit älteren Wörtern, die bald fällig oder oft falsch waren.
- Lektionen ohne genug sichere Sätze bekommen weniger Satzaufgaben, keine erfundenen.

## 3. Fortschritt
Wort-IDs, gelernte Wörter und Stempel bleiben. Welche Wörter zu welchem Halt gehören, wird fest gespeichert, damit neue
Wörter nichts verschieben. Sind alle Wörter eines Halts gelernt, gilt er als geschafft. Ein automatischer Test prüft
das mit einem Lernstand aus der heutigen Version.

## 4. Tab „Vokabeln“ (Lernen · Vokabeln · Wörterbuch · Profil)
- **Oben:** „Fällig heute“ (große Karte, das bisherige Wiederholen) und „Meine schweren Wörter“.
- **Darunter:** Sets nach Linie, umschaltbar nach Thema oder Stufe. Jedes Set zeigt einen Balken
  neu / am Lernen / sicher. Nur erreichte Bereiche, Schalter „alle Sets anzeigen“.
- **Im Set vier Modi:** Karteikarten (umdrehen, wischen, beide Richtungen) · Lernen (FSRS) · Test (Multiple Choice und
  Tippen gemischt, Ergebnis am Ende) · Zuordnen gegen die Zeit mit Bestzeit.
- **iPhone:** eine Spalte. **Desktop:** Sets links, gewähltes Set mit Modi und Wortliste rechts.

## 5. Review-Modus für Muttersprachler
Er fehlt noch, beide Aufträge setzen ihn aber voraus. Vorschlag: Er kommt direkt nach Linie 1. Per Link, Wort für Wort
und Satz für Satz ✓ / ✗ / „wir sagen eher: ___“, Ergebnis als Datei.

## 6. Mehr Wörter
Durchgezählt wurden das Motus-Wörterbuch (3604 Einträge) und die Wiktionary-Liste (1914).

| | Noch nicht in der App | Einschätzung |
|---|---|---|
| In beiden Quellen | 101 | ca. 70 brauchbar, der Rest sind Nebenformen oder Seltenes |
| Nur Motus | ca. 2300 | Suche nach Alltagsbegriffen: ca. 170 Treffer, teils Synonyme |
| Nur Wiktionary | ca. 900 | grob geschätzt 100–150 brauchbar, viel Poetisches und Ableitungen |

**Empfehlung: 300 neue Wörter in 3 Batches.** Mehr geht nur mit vielen veralteten oder unsicheren Wörtern. Nur etwa 70
sind doppelt belegt, die übrigen stehen nach der Datenregel auf „niedrig“.

- **Fehlt ganz oder fast:** Farben (z. B. schwarz, braun), Werkzeug und Reparatur (Hammer, Seil, Schloss), Büro und
  Post (Stempel, Unterschrift), Musik, Kochen (braten, umrühren, grillen), Landwirtschaft und Fischen (Ernte, Netz).
- **Zu dünn:** Zeit in Stufe 1 (4 Wörter), Begrüßung (8), Kultur (12), Freizeit (15), Charakter (stur, feige, stolz).
- **Nicht aus diesen Quellen zu bekommen:** Handy, Internet, Social Media und Alltagssprache mit Englisch. Dafür
  braucht es Nikolas oder einen Muttersprachler.

## 7. Neue Halte
Rund 120 Wörter füllen dünne Halte auf, für die übrigen 180 reichen 6–8 neue Halte auf einer neuen Linie.
Soccsksargen rückt dann von Linie 5 auf 6; dort gibt es noch keine Wörter, also geht nichts verloren.

**A: Nord-Iloilo (Empfehlung)**, Hiligaynon-Gebiet und nah an seinem Jahr in Iloilo:

| Ort | Zone | Küste | Wahrzeichen (erst Platzhalter) |
|---|---|---|---|
| Pototan | Vorort | nein | Lichterfest auf der Plaza |
| Dingle | Provinz | nein | Höhlen im Bulabog-Putian-Park |
| Barotac Nuevo | Vorort | nein | Plaza mit Fußballfeld |
| Dumangas | Vorort | Kai | Fährhafen |
| Concepcion | Provinz | Strand | Inselberge |
| Estancia | Vorort | Kai | Fischereihafen |
| Carles | Provinz | Strand | Gigantes-Inseln |

**B: Antique & Aklan** (San Jose, Tibiao, Culasi, Pandan, Boracay, Ibajay, Kalibo): bekanntere Motive, aber dort
spricht man vor allem Kinaray-a und Aklanon.

Lage, Küste und Wahrzeichen stammen aus dem Gedächtnis und werden vor dem Anlegen geprüft.

## 8. Reihenfolge
1. Lektionen mit Sätzen für Linie 1 → 2. Tab „Vokabeln“ → 3. Review-Modus → 4. Linien 2–4 →
5. erster Batch mit 100 Wörtern und 15 Stichproben → 6. weitere Batches und neue Linie.
