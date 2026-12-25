# Auftrag: großer Feinschliff (Nikolas, 2026-12-25)

Alles ist freigegeben, keine Entwürfe vorher zeigen. Er ist eventuell nicht da: im Zweifel sinnvoll entscheiden, in `FRAGEN.md` schreiben, weitermachen.
Vor jedem Block den Abschnitt hier noch einmal lesen. Nur abhaken, was im fertigen Bild oder in der Bewegung gesehen wurde.

## Vorab
- [x] `STAND.md`, `STIL.md`, `MAENGEL.md`, passende Abschnitte in `AUFBAU.md` und `PRUEFEN.md` lesen. Diesen Auftrag vollständig als Checkliste speichern.
- Nach jedem Punkt Zwischenstand sichern, nach jedem Block veröffentlichen, wenn die passenden Tests durchlaufen.
- Lernstand ist das Wichtigste: Karten, Termine, Punkte, Serie und Fortschritt bleiben erhalten. Alle Tests bleiben stumm.

## Nebenher: Fehlersuche
- [x] Gleich zu Beginn einen Helfer parallel die ganze App durchgehen lassen wie jemand, der sie zum ersten Mal öffnet: Start, Lektion, Wiederholen, Vokabeln, Hör-Modus, Wörterbuch, Profil, Einstellungen, Prüfseite. Deutsch und Englisch, Handy und Desktop, leerer und voller Lernstand, offline.
- [x] Er sucht echte Fehler, unklare Texte, Abgeschnittenes, zu kleine Knöpfe, Umwege und Hänger. Er ändert nichts, sondern schreibt nur eine Liste. Nicht gleichzeitig mit Tempotests oder Simulator, der Mac hat nur 8 GB.
- [x] Am Ende das Eindeutige beheben. Größeres und Geschmacksfragen nach Wichtigkeit sortiert in `VORSCHLAEGE.md`. Keine neuen Funktionen.

## Block 1: Kleine Dinge zuerst
- [x] **Immer Tag:** neuer Schalter unter Profil, Zahnrad, „Straße“: „Tag und Nacht nach Uhrzeit“. Ausgeschaltet ist überall heller Tag. Standard bleibt an.
- [x] **Einsprechen:** Automatische Tonbewertung (zu leise, mehrere Geräusche, abgeschnitten) kommt ganz weg, auch beim Einarbeiten. Nach jeder Aufnahme immer anhören, neu aufnehmen, weiter. Zu hören ist genau die Fassung, die in der App landet. Einzige Meldung: Es kam überhaupt kein Ton an. Beim Zuschneiden lieber etwas mehr Rand lassen. Bisherige Antworten auf der Prüfseite bleiben erhalten.
- [x] **Jeepney:** Er steht am Anfang jeder Linie, auch wenn ich dort noch gar nicht bin. Er soll nur dort stehen, wo ich wirklich bin, auf anderen Linien ist die Haltestelle leer. Der Stau gehört zum Jeepney. Fahre ich auf eine andere Linie, kommt er dort nachvollziehbar an.
- [x] **Tricycles im Gegenverkehr** fahren in der echten App rückwärts, weil sie doppelt gespiegelt werden (`stau/gegenverkehr.tsx` und `tricycle.tsx`). Jede Fahrzeugart in der App selbst prüfen, nicht auf der alten Testseite.
- [x] **Browser-Tab:** Dort sieht er noch das ganz alte Logo, wahrscheinlich hat der Browser es sich gemerkt. Den Symbolen neue Dateinamen geben und die veröffentlichte Fassung prüfen.
- [x] **Panay in Capiz** heißt auf Schildern und in Listen jetzt „Pan-ay“.
- [x] **Linienschild „Negros Occidental“** am Jeepney ist viel zu klein. Kürzer oder zweizeilig, so gut lesbar wie „Capiz“.
- [x] **Passi:** Das Haltestellenschild verdeckt das Schild „Weighing“.
- [x] **Lapuz:** Das Malergerüst verdeckt den Namen PANAY STAR.
- [x] **Schule in Pavia:** Nachts um 21 Uhr spielen dort noch Kinder. Alle Orte auf solche Fehler prüfen.

## Block 2: Wiederholen mit zwei Stufen statt vier
- [x] „Nochmal, Schwer, Gut, Leicht“ verschwindet überall. Man grübelt zu lange und belügt sich im Zweifel selbst.
- [x] Auswahl, Tippen und Sätze: Die App weiß selbst, ob es richtig war. Es gibt nur noch „Weiter“. Ein kleiner Tippfehler zählt als gewusst, wird aber gezeigt. Beim Tippen bleibt ein unauffälliges „War doch richtig“.
- [x] Aufdecken: erst umdrehen, dann links wischen für „Weiß ich nicht“, rechts für „Weiß ich“. Vorbild Quizlet: Die Karte folgt dem Finger, Farbe und Wort zeigen, wohin es geht. Darunter dieselben zwei Knöpfe. Am Desktop Leertaste zum Umdrehen, Pfeil links und rechts zum Antworten.
- [x] „Rückgängig“ für die letzte Karte. Termin und Punkte stimmen danach genau wie vorher.
- [x] Die Übung „Karteikarten“ im Tab Vokabeln kann schon wischen. Beide sehen gleich aus und bedienen sich gleich.
- [x] Alte Bewertungen bleiben gespeichert, bestehende Termine verschieben sich nicht.
- [x] Vor dem Veröffentlichen mit Update und Abgleich testen. „Rückgängig“ besonders gründlich: erste und letzte Karte, nach falscher Antwort, direkt vor dem Schließen.

## Block 3: Startanimation
Sie gefällt ihm, ruckelt aber, stockt und wirkt manchmal abgebrochen. Diese Ursachen fallen im Code auf, prüfen:
- [x] Die Strahlen kommen mit voller Geschwindigkeit an und stoppen hart. Sie sollen weich abbremsen und sanft einrasten.
- [x] Der Fuß eines Strahls ist schon gerade, während die Spitze noch fliegt. Dadurch entsteht ein Knick wie ein S. Jeder Strahl hat in jedem Bild eine einzige gleichmäßige Biegung, die sich langsam aufrichtet.
- [x] Die Farbflächen springen unterwegs hart um. In der Bewegung fließend, erst am Platz wieder kantig.
- [x] Die Strahlen überdecken sich zu stark. Mehr Abstand, klar lesbare Bündel, trotzdem ein dichter Strudel.
- [x] Der Hintergrund springt fast schlagartig von Petrol auf Weinrot. Er soll über mindestens eine Sekunde wie ein Sonnenaufgang wandern, mit warmen Zwischentönen, im Takt der einrastenden Strahlen, auch in der Leiste hinter der Uhr.
- [x] Bei langsamen Geräten wird mitten im Flug die Auflösung umgestellt. Vorher entscheiden oder unsichtbar machen.
- [x] Ändert sich im Übergang kurz die Fenstergröße, bricht das Intro sofort ab. Es darf nur durch echtes Antippen oder eine Taste enden, und auch dann weich.
- [x] Am Ende ein ruhiger Moment mit der fertigen Sonne. Höchstens etwa 5 Sekunden, das Laden der App wird nicht langsamer.
- [x] Form der Strahlen: etwas näher an der philippinischen Flagge. Dort sind sie an der Scheibe schmal, werden nach außen breiter und enden in einer kurzen Spitze. Vorlage ist das neue App-Logo. Das Kantige bleibt. Ladebild und Lektionsende ziehen mit, das Logo bleibt unverändert.
- [x] Prüfen: alle 50 Millisekunden ein Einzelbild auf einen Bogen, dazu einmal in Zeitlupe. Kein Knick, kein Farbsprung, kein Ruck.

## Block 4: Concepcion wird ein besonderer Halt
Jetzt wirkt es wie ein aufgestelltes Bild: Das Meer hinter der Straße liegt auf Dachhöhe und scheint zu schweben, links und rechts läuft die Wiese einfach weiter. Ganz neu aufbauen. Es muss nicht genau der Wirklichkeit entsprechen.
- [x] Idee: Die Straße läuft über einen schmalen, langen Sandstreifen mit Meer auf beiden Seiten, wie die Kurische Nehrung. Vorn Strand und Wasser, dahinter die Straße, gleich dahinter wieder ein schmaler Strand und offenes Meer bis zum Horizont.
- [x] Keine Häuserzeile, keine Wiese, keine Büsche und keine Bergkette hinter der Straße, nur Palmen, Strandhafer, ein, zwei Hütten, Boote, Netze. Sand weht auf die Fahrbahn.
- [x] Perspektive ist das Wichtigste: ein einziger, gerader Horizont über die ganze Breite, nicht höher als sonst in der Szene der Übergang von Land zu Himmel. Das Wasser beginnt tief, direkt hinter dem hinteren Strand, und liegt flach. Nach hinten werden Wellen, Boote und Abstände kleiner, Farben blasser. Nichts schwebt, nirgends eine Kante oder ein Rahmen.
- [x] Die Inseln stehen im Wasser auf dem Horizont, mit Uferlinie und Spiegelung: vorn groß Pan de Azucar mit dem steilen grünen Berg, daneben und dahinter kleinere in verschiedenen Formen. Natürlich geformt, bisher sieht die hintere aus wie eine Stufenpyramide, und die Felsen wirken aufgeklebt.
- [x] Übergänge: Von Ajuy her und nach Sara hin wird das Land allmählich schmaler und wieder breiter, Häuser und Strommasten hören vorher auf. Man fährt spürbar auf die Nehrung hinaus.
- [x] Die Ebenen bewegen sich beim Fahren und Wischen stimmig, der Horizont bleibt ruhig. Nachts Mondlicht auf beiden Wasserflächen und Lampen der Fischerboote.
- [x] Am Ende einem Prüfer ohne Vorwissen zeigen: Erkennt er sofort eine Straße mitten im Meer?

## Block 4b: Mehr Orte mit dem Fehler von Concepcion (Nachtrag, 2026-12-25)
Das Problem: Flächen, die eigentlich flach am Boden liegen, also Wasser, Teiche, Beete, sind so gezeichnet, als würde man steil von oben draufschauen. Alles andere sieht man von vorn. Dadurch klettern sie nach oben, wirken wie ein aufgestelltes Bild, und links und rechts läuft die Wiese einfach weiter.

**Grundregel**
- [x] auch in `STIL.md` aufnehmen
- Flache Flächen hinter der Straße sind flache, waagerechte Streifen. Sie steigen im Bild kaum an und bleiben deutlich unter den Dächern der Nachbarhäuser.
- Nach hinten wird alles schnell schmaler, kleiner, blasser und enger beieinander.
- Eine Fläche endet nie mit einem Rand wie ein Bilderrahmen. Sie läuft seitlich hinter Häusern, Bäumen oder Schilf weiter oder geht weich in die Umgebung über.
- Auch Hügel und Felsen stehen nie einzeln auf der Wiese. Ihre Füße laufen breit aus und verbinden sich mit dem Hinterland.
- Was im Wasser oder auf dem Boden steht, hat dort seine Füße, mit Schatten oder Spiegelung.

**Neu aufbauen**
- [x] **Ajuy:** Die Fischteiche liegen übereinander wie Treppenstufen bis auf Höhe der Büsche. Mach daraus eine weite, flache Teichlandschaft über die ganze Breite hinter der Straße: niedrige Dämme, schmale spiegelnde Wasserstreifen, die nach hinten immer dünner werden, dahinter Schilf und Palmen klein am Horizont. Das Wächterhaus auf Stelzen bleibt das Wahrzeichen und steht sichtbar auf einem Damm oder im Wasser. Netze, Reiher, Fischer mit Boot bleiben, in der richtigen Größe. Hier beginnt schon der Übergang zur Nehrung von Concepcion: Je weiter man fährt, desto mehr Wasser und desto weniger Land.
- [x] **Mangrove School bei Escalante:** Das Wasser klettert mit braunem Rand den Hang hoch. Schule, Steg, Turm und Mangroven sollen in einem flachen, breiten Gewässer stehen, das seitlich hinter Mangroven weiterläuft. Pfosten und Wurzeln stehen sichtbar im Wasser und spiegeln sich.
- [x] **Sibunag:** Die Salzbeete stehen fast senkrecht wie ein Brett auf einem Hügel. Leg sie flach und breit neben und hinter das Salzhaus, als niedrige, glitzernde Streifen mit kleinen Salzhaufen und Arbeitern, die nach hinten kleiner werden. Der Hügel darunter verschwindet.

**Nur einbetten, das Motiv selbst gefällt ihm**
- [x] **Pilar und Dingle:** Die Felsen stehen allein in der flachen Wiese. Gib ihnen auslaufende Füße, Geröll und bewachsene Hänge, die sich seitlich ins Hinterland fortsetzen.
- [x] **Dumarao:** Der Hügel ist ein steiler Kegel. Flacher und breiter, mit weiteren sanften Weidehügeln daneben und dahinter.
- [x] **Kabankalan** steht schon in Block 6. Dort gilt dieselbe Regel, auch für das Wasserbecken.
- [x] Die kleinen Fischteiche, die als Füllstück zwischen Häusern vorkommen, zum Beispiel in Himamaylan und Pontevedra, an dieselbe Regel anpassen.

**Nicht anfassen**
- Pavia mit dem Reisfeld bleibt, wie es ist. Alle Halte, die hier nicht genannt sind, sind in dieser Hinsicht in Ordnung.

**Prüfen**
- [x] Jeden geänderten Ort am Handy und am Desktop ansehen, tags und nachts, auch während der Fahrt und beim Wischen: Verschieben sich die Ebenen stimmig, oder löst sich eine Fläche vom Boden?
- [x] Ajuy, Concepcion und Sara einmal als ein langes, durchgehendes Bild ansehen. Man soll spüren, wie das Land schmaler und wieder breiter wird.
- [x] Ajuy, Mangrove School, Sibunag und Concepcion am Ende einem Prüfer ohne Vorwissen vorlegen, mit nur einer Frage: Liegt hier irgendwo Wasser oder Boden schief, schwebt oder wirkt wie ein aufgestelltes Bild? Was er nennt, beheben.

## Block 5: Berge und Kanlaon
- [x] Normale Bergketten zurück auf die Fassung vor „Monumentale Bergkette und Kanlaon“ (Stand direkt vor Commit d63e427): heller, ruhiger, grünlicher, klare einzelne Gipfel, in Capiz weiche Hügel. Orte, die es damals noch nicht gab, bekommen Berge im selben Stil. Halte in Iloilo City, die keine hatten, haben wieder keine.
- [x] Leicht angepasst: am Tag erkennbar grün und dunstig statt graublau, etwas mehr Form durch Licht und Schatten, nachts dunkles Blaugrün statt Grau.
- [x] Der Kanlaon ist auf der ganzen Insel Panay nicht zu sehen, auch nicht klein (Iloilo City, Rund um Iloilo, Capiz, Nord-Iloilo). Es gibt ihn nur auf Negros und klein auf Guimaras, wo man nach Negros schaut.
- [x] Neue Form: Die Hänge laufen unten lang und flach aus, ähnlich wie beim Fuji. Bewaldet grün, nur ganz oben kahl. Größe, Lage und Blickwinkel wechseln je nach Ort.
- [x] Die Rauchfahne bewegt sich ganz langsam, ohne das Handy zu belasten. Mit „Bewegung reduzieren“ steht sie still.

## Block 6: Orte, Ufer, Fahrzeuge
- [x] **Glocke in Pan-ay:** wirkt flach und ist zu schmal. Das Original ist etwa 2,1 Meter breit und 1,5 Meter hoch. Ausgestellter Rand, Ringe, angedeutete Inschrift, Bronze mit Patina, Glanzkante, Klöppel, kräftiger Balken, Schatten im Turm. Sie ist der Star des Orts, auch am Handy.
- [x] **Kabankalan:** Die Schlucht steht wie eine runde Kuppel in der Wiese. Links und rechts laufen bewaldete Hänge weiter. Der rechte Wasserfall fällt zu schräg.
- [x] **Große dunkle Mangroven im Vordergrund**, zum Beispiel zwischen Arevalo und Lapuz: Durch die Krone sieht man den Sand. Neu zeichnen, dichte Krone, klare Stelzwurzeln. Die am Steg in Himamaylan sind zu regelmäßig.
- [x] Das dunkle **Treibholz** im Vordergrund, zum Beispiel in Roxas City, sieht aus wie ein Wal.
- [x] **Rotes Fischerboot in Oton:** Am Heck liegen gerade weiße Striche. Stehende Boote haben kein Kielwasser, fahrende ein natürliches. Alle Boote prüfen.
- [x] **Lange Strände** zwischen den Halten sind leer und wiederholen dieselben Äste, Krabben und Pflanzen. Mehr Abwechslung, aber ruhig.
- [x] **Autos, Vans, Busse, Laster und andere Jeepneys** sind zu glatte Kästen. Tiefe geben: Radkästen, Fensterrahmen, Spiegel, Licht und Schatten, Schmutz, Ladung, Leute.
- [x] **Andere Jeepneys:** mindestens sechs klar verschiedene, mit Chrom, Bemalung, Dachgepäck, Wimpeln. Erfundene Namen, keine echten Marken. Der ISLAND QUEEN setzt sich weiter vor allem durch seine Größe ab. Die Tricycles gefallen ihm, dort nichts umzeichnen.
- Erlaubt: bis zu 20 frei lizenzierte Fotos laden, zusammen höchstens 50 MB, nur in `referenzen/fotos`, mit Eintrag in `QUELLEN.md`.

## Prüfen und Abschluss
- [x] Zeichnungen: kurze Prüfregel. Weil Berge und Fahrzeuge überall vorkommen, einmal alle Halte als Bogen ansehen, dazu eine Auswahl nachts und am Handy.
- [ ] Volles Programm genau einmal, ganz am Ende und für alles zusammen: Update mit mehreren Lernständen, Abgleich zwischen altem und neuem Gerät, alle Abläufe, iPhone-Simulator in Safari und vom Homescreen, Tempo alt gegen neu. Block 2 vorher schon mit Update und Abgleich testen, bevor er live geht.
- [ ] Zum Schluss diesen Auftrag Zeile für Zeile durchgehen: Ist wirklich alles drin?
- [ ] Notizen aktualisieren, Auftrag ins Archiv, veröffentlichen.
- [ ] Bericht kurz und ohne Fachsprache: was live ist, welche Fehler selbst gefunden und behoben, was er am echten Handy ansehen soll, womit ich noch nicht zufrieden bin.

## Protokoll
