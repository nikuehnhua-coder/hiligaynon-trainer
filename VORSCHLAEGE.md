# Vorschläge für die App

Stand: 2026-12-26. Entstanden am 2026-12-23 nach einem Durchgang durch alle Tabs und Lektionen (iPhone und Desktop). Nach Wirkung sortiert.
Aufwand: klein = ein Abend, mittel = einige Tage, groß = eigenes Projekt. Nichts davon ist gebaut, außer dem Abschnitt „Schon umgesetzt“.

## 1. Zuerst: größter Gewinn beim Lernen

1. **Muttersprachlerin prüfen und einsprechen lassen:** gebaut am 25.12. (`?review`). Jetzt fehlen nur ihre Dateien. 575 von 1755 Wörtern gelten als unsicher.
2. **Hören üben:** gebaut am 25.12., wird frei, sobald 15 deiner gelernten Wörter Ton haben.
3. **Fehler erklären statt nur zeigen** (klein). Bei einer falschen Auswahl zusätzlich sagen, was das gewählte Wort heißt:
   „utan heißt Gemüse“. So lernt man aus einem Fehler zwei Wörter. Die Daten sind alle schon da.
4. **Beide Richtungen nicht am selben Tag** (klein). Nach einer Lektion werden Hiligaynon → Deutsch und Deutsch → Hiligaynon gleichzeitig
   fällig. Die erste Karte verrät dann die zweite. Besser: die zweite Richtung einen Tag später.
5. **Wiederholen in Sätzen** (mittel). Wörter, die sicher sitzen, beim Wiederholen als Lückensatz abfragen statt einzeln. Die 1528 Sätze sind
   bisher nur in Lektionen zu sehen.
6. **Verwechslungspaare** (mittel). Die App merkt sich, welche zwei Wörter du öfter vertauschst, und stellt sie gezielt nebeneinander.

## 2. Motivation

1. **Wochenrückblick im Profil** (klein): neu gelernt, wiederholt, schwerste Wörter, im Vergleich zur Vorwoche.
2. **Serie mit Pausentag** (klein): Ein verpasster Tag pro Woche beendet die Serie nicht. Heute reicht ein Flugtag, und alles steht auf null.
3. **Kurze Runde** (klein): Knopf „5 Minuten“ mit den zehn wichtigsten fälligen Karten, für unterwegs.
4. **Wahrzeichen als Belohnung** (mittel, passt zum neuen Stil): Im Stempelheft öffnet ein geschaffter Halt sein Wahrzeichen groß,
   mit einem Satz dazu, was dort wirklich steht.
5. **Eigene Wörter** (mittel): unterwegs Gehörtes notieren, wird ein eigenes Set.

## 3. Design, das noch nicht stimmig ist

1. **Übrige Bilder nachziehen** (mittel). Neben der neuen Straße wirken Stempel und Icons schlichter. Die Sonne am Lektionsende ist seit 2026-12-24 neu.
2. **Fehlerfarbe** (klein): „Nicht ganz“ ist ein leuchtendes Orangerot (#c2410c). Deine Vorgabe ist matt; das Weinrot #9b2f3a passt besser.
3. **Profil ist auf dem iPhone sehr lang** (klein). Einstellungen, Abgleich und Sicherung stehen unter 55 Stempeln und 21 Grammatikzeilen.
   Vorschlag: nur die aktuelle Linie aufgeklappt, Einstellungen über ein Zahnrad oben rechts.
4. **Tab Vokabeln am Desktop** (klein): Die rechte Hälfte ist leer, solange nichts gewählt ist. Dort könnte gleich das aktuelle Set stehen.
5. **Quellen im Wörterbuch** (klein): Für den Alltag sind die langen Quellenzeilen zu viel. Hinter „Quelle anzeigen“ einklappen.
6. **Lernstand im Wörterbuch** (klein): kleiner Punkt neben jedem Wort (neu, am Lernen, sicher) wie in den Sets.

## 4. Technik

1. **Startgeschwindigkeit** (mittel): Alle 1755 Wörter und Sätze werden beim Start geladen (1,6 MB, übertragen 224 KB). Nur die eigene Linie
   sofort laden, den Rest danach.
2. **Auf einem echten iPhone messen** (klein, braucht dich): Alle Messungen stammen vom Mac; auch der iPhone-Simulator rechnet mit dessen Leistung.
3. **Erinnerung an die Sicherung** (klein): Wer sich nicht anmeldet, hat den Lernstand nur auf einem Gerät. Einmal im Monat sanft erinnern. Wer die App
   vom iPhone-Homescreen löscht, verliert ihn dort ganz.

## Schon umgesetzt (live)

- Neues Icon und Intro beim Öffnen (2026-12-24).
- Die neue Straßen-Szene lädt getrennt von der Oberfläche: „Lektion starten“ ist schneller da als vorher.
- Wörterbuch findet Wörter auch bei anderer Schreibweise: „tobig“ findet „tubig“, „kanon“ findet „kan-on“. Greift nur, wenn die normale
  Suche nichts findet.
- Hinweis unter dem Grammatik-Heft im Profil klebte am Kartenrand, hat jetzt Abstand.
- Vorleseprogramme sagen im Wörterbuch an, ob ein Eintrag offen ist.

## Aus dem Stau-Auftrag (2026-12-25)
- **Intro-Farbregeln nach dem Intro entfernen** (klein, unsichtbar): `html:has(#intro…)` in `src/intro/intro.css` lässt den Browser bei jeder kleinen Änderung die ganze Szene neu berechnen
  (gemessen 8,6 statt 0,3 ms). Am Intro selbst ändert sich nichts. Nicht gemacht, weil das Intro nicht angefasst werden sollte.

## Aus der Fehlersuche (2026-12-25), nach Wichtigkeit
Die eindeutigen Fehler sind behoben (Liste: `auftraege-archiv/FEHLERLISTE.md`). Übrig ist, was eine Entscheidung von dir braucht oder größer ist:
1. **Englische Bedeutungen glätten** (mittel): 71 sind sehr lang, manche holprig („of clothes, to wash“), bei bulig steht „bunch of banana fruits“ vor „help“. Braucht eine Durchsicht Wort für Wort.
2. **Wortart passt nicht zur Übersetzung** (klein): hulat steht als Substantiv bei „warten“. Kommt aus dem alten Wörterbuch. Vorschlag: Wortart in solchen Fällen weglassen.
3. **Neue Wörter aus einem Set erst vorstellen** (mittel): In Lektionen werden sie gezeigt, in Sets sofort abgefragt.
4. **Notizen am Wort** (klein): Dort stehen Arbeitsnotizen („Bei Motus (1971): …“). Für dich vielleicht interessant, für andere zu viel. Einklappen?
5. **Sprache beim ersten Start** (klein): Ein englisches Handy bekommt trotzdem die deutsche App; umstellen geht nur im Profil.
6. **Deutsches Wörterbuch** (klein): „water“ findet tubig nicht zuerst. Und die Suche ist weg, wenn man den Tab wechselt.
7. **Kleinigkeiten:** langer Satz am Ende der „5 Minuten“, Fehlerliste im Hör-Modus scrollt in einem kleinen Kasten, Konfetti liegt über dem Text.
