# Vorschläge für die App

Stand: 2026-12-23, nach einem Durchgang durch alle Tabs und Lektionen (iPhone und Desktop). Nach Wirkung sortiert.
Aufwand: klein = ein Abend, mittel = einige Tage, groß = eigenes Projekt. Nichts davon ist gebaut, außer dem Abschnitt „Schon umgesetzt“.

## 1. Zuerst: größter Gewinn beim Lernen

1. **Muttersprachler prüfen lassen und gleich aufnehmen** (mittel, braucht eine Person). Von 1755 Wörtern sind 52 geprüft und 52 vertont,
   575 gelten als unsicher. Mehr als jede neue Funktion hilft es, wenn jemand aus Iloilo den Prüflink öffnet. Dazu ein Aufnahmeknopf im
   Prüfmodus: Wort antippen, sprechen, fertig. Reihenfolge: zuerst die Wörter der Linie 1.
2. **Hören üben** (mittel, nach 1). Wort oder Satz hören, dann Bedeutung wählen oder tippen. Bisher wird nur gelesen und geschrieben;
   im Gespräch in Iloilo braucht man zuerst das Ohr.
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

1. **Neuer Straßenstil in die App** (mittel). Danach wirkt alles andere ruhiger, und die Illustrationen im Lektionsende (`Sonne`),
   Stempel und Icons sollten nachziehen.
2. **Fehlerfarbe** (klein): „Nicht ganz“ ist ein leuchtendes Orangerot (#c2410c). Deine Vorgabe ist matt; das Weinrot #9b2f3a passt besser.
3. **Profil ist auf dem iPhone sehr lang** (klein). Einstellungen, Abgleich und Sicherung stehen unter 55 Stempeln und 21 Grammatikzeilen.
   Vorschlag: nur die aktuelle Linie aufgeklappt, Einstellungen über ein Zahnrad oben rechts.
4. **Tab Vokabeln am Desktop** (klein): Die rechte Hälfte ist leer, solange nichts gewählt ist. Dort könnte gleich das aktuelle Set stehen.
5. **Quellen im Wörterbuch** (klein): Für den Alltag sind die langen Quellenzeilen zu viel. Hinter „Quelle anzeigen“ einklappen.
6. **Lernstand im Wörterbuch** (klein): kleiner Punkt neben jedem Wort (neu, am Lernen, sicher) wie in den Sets.

## 4. Technik

1. **Startgeschwindigkeit** (mittel): Alle 1755 Wörter und Sätze werden beim Start geladen (1,6 MB, übertragen 224 KB). Nur die eigene Linie
   sofort laden, den Rest danach.
2. **Neue Szene getrennt laden** (klein, beim Einbau): Sie ist etwa 970 KB groß (übertragen 219 KB). Wenn sie erst nach der
   Oberfläche kommt und die alte Szene samt Bildern wegfällt, startet die App nicht langsamer als heute.
3. **Auf einem echten iPhone messen** (klein, braucht dich): Alle Messungen stammen vom Mac mit gebremstem Prozessor.
4. **Erinnerung an die Sicherung** (klein): Wer sich nicht anmeldet, hat den Lernstand nur auf einem Gerät. Einmal im Monat sanft erinnern.

## Schon umgesetzt (nur auf dem Zweig `neuer-stil`, nicht live)

- Wörterbuch findet Wörter auch bei anderer Schreibweise: „tobig“ findet „tubig“, „kanon“ findet „kan-on“. Greift nur, wenn die normale
  Suche nichts findet.
- Hinweis unter dem Grammatik-Heft im Profil klebte am Kartenrand, hat jetzt Abstand.
- Vorleseprogramme sagen im Wörterbuch an, ob ein Eintrag offen ist.
