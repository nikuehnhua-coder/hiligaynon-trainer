# Nachtauftrag 2 (2026-12-29)
Wischen, Boote, Startanimation, Klänge, Profil und viele Kleinigkeiten. Nikolas schläft: keine Fragen stellen, alles ist freigegeben.
Zweifel in `FRAGEN.md`, dann weiter. Zurück ginge es mit dem git-Tag `vor-nacht-2`.

## Vorab
- [x] `CLAUDE.md`, `STAND.md` und die passenden Abschnitte in `AUFBAU.md`, `STIL.md`, `PRUEFEN.md` lesen.
- [x] Auftrag vollständig als Checkliste speichern, nach jedem Punkt abhaken und committen. Tag `vor-nacht-2`.
- Reihenfolge einhalten, jeden Block einzeln prüfen und veröffentlichen. Klappt einer nicht sauber, bleibt er auf dem Zweig und es geht weiter.
- Lernstand bleibt erhalten, Tests stumm, das Handy bleibt kühl.

## Block 1: Wischen zwischen den Halten
Das Gefühl ist seit dem Nachtrag schlechter: statisch, stoppt abrupt, ruckelt trotzdem. „Wird nur langsamer, nie wieder schneller“ war falsch und gilt nicht mehr.
- [x] Die Vorgabe aus Tests und Notizen streichen.
### a) Das alte Gefühl zurück
- [x] Genau die Feder von vor f394520 (FEDER 0.0085, `gleiten` in SzeneNeu.tsx): nimmt nach dem Loslassen Fahrt auf, läuft lang und weich aus. Keine eigene Kurve erfinden.
      Vergleich bei 330 Punkten Weg und Tempo 0,8: steigt nach 50 ms auf 1,08, bei 600 ms auf 0,07. Die jetzige wird nur langsamer und bricht bei 600 ms aus 0,18 ab.
- [x] Kein Zurück zum alten Halt und Warten, wenn der nächste noch nicht gezeichnet ist (`steht(i)`, `hin(start, 0)`): daher kam das Stocken von früher.
- [x] Behalten: genau ein Halt je Wisch, nahtloser Anschluss beim nächsten Wisch, Verhalten an den Straßenenden, Trackpad-Nachlauf, nie eine leere Stelle.
### b) Das Ruckeln an der Wurzel
Gemessen an 4a04342 (Chromium, 390×844, dreifache Auflösung, viermal gebremst, vier Wische): je Bild rund 9 ms Layerize und 4 ms Paint, dazu Skriptblöcke bis 91 ms.
- [x] Nachprüfen.
- [x] Nach dem Loslassen läuft die Fahrt als fertige Animation auf dem Grafikchip (Web Animations, nur `transform`, alle Ebenen mit derselben Federkurve als Stützstellen). Greift der Finger hinein, übernimmt er exakt an der sichtbaren Stelle.
- [x] `zeichne` setzt beim Wischen nur noch Ebenen (nicht Räder, Jeepney-Körper, Licht, Rauch, Sichtbarkeit der Berge).
- [x] Beim Loslassen und während der Fahrt kein React-Aufbau (`setFaehrt`, `flushSync` in `melden`), kein Zeichnen großer Teile, keine Messung des Layouts. Alles davor oder danach.
- [x] Ebenen und Speicher auf der Grafikseite zählen, übergroße Ebenen verkleinern, wenn das hilft.
- [x] (nicht nötig, das Ziel ist auch so erreicht) Reicht das nicht: an zwei Halten die unbewegten Teile der Nachbarhalte während der Fahrt als fertiges Bild zeigen, das die App selbst aus der Zeichnung erzeugt. Zeichnung bleibt einzige Quelle. Nur übernehmen, wenn messbar flüssiger und gleich aussehend.
- [x] Ziel: kein sichtbarer Hänger bei viermal gebremstem Prozessor, vorher und nachher mit Zahlen.
### c) Messseite für sein echtes iPhone (`…/?messen`)
- [x] Führt in etwa einer Minute durch: fünf ruhige Wische, fünf schnelle, einmal „Stau ansehen“, einmal Startanimation. Zeichnet jedes Bild auf: Abstände, Hänger, was gerade lief, Gerät, iOS, Bildrate, ob vom Homescreen.
- [x] Umschalter für das Wischgefühl: „wie früher“ (Standard), „etwas straffer“, „etwas weicher“. Die Wahl gilt danach auf diesem Gerät.
- [x] Knopf „Ergebnis kopieren“, kurzer Text ohne persönliche Daten. Ehrlich dazuschreiben, was die Zahlen nicht zeigen (was der Grafikchip allein macht).

## Block 2: Boote und anderes Schwankende
Die Boote ruckeln sichtbar: Sie rücken nur achtmal je Sekunde vor (`puls.ts`), dazu in groben Stufen (`steps(8)` in `strasse.css`).
- [x] Schwanken, Heben und Ziehen an der Leine flüssig: jedes sichtbare Boot als eigene kleine Ebene, nur vom Grafikchip bewegt, ohne die große Zeichnung neu aufzubauen. Weiche Kurven statt Stufen.
- [x] Spiegelung, Schaum und Ringe dürfen seltener rücken, wenn es nicht auffällt. Das Boot löst sich nie sichtbar vom Wasser.
- [x] Alles andere suchen, was auffällig abgehackt wirkt: Bojen, Fahnen, Wimpel, Palmen, Wäsche, Rauch. Beheben, wo man es sieht.
- [x] Außerhalb des Bilds steht alles. Last in Ruhe höchstens minimal höher, vorher und nachher messen, auch auf Linie 3 und 4 mit vielen Booten.

## Block 3: Startanimation (fertig, live)
Es flackert weiter jedes Mal kurz, bevor sie beginnt, und stockt noch.
### a) Flackern
- [x] Vermutung: iOS zeigt zwischen Startbild und erstem Bild seine eigene weiße Fläche. Das Intro beginnt hell, in fast genau diesem Weiß, wie heller Morgendunst, und geht in 300 bis 400 ms weich in die bekannten Farben über. Startbilder, html, #intro, Leinwand, theme-color und manifest passen dazu. Danach bleibt die Animation, wie sie ist.
- [x] Zeigt iOS im dunklen Modus Schwarz: herausfinden, ob es sich festlegen lässt (color-scheme), sonst passende Startbilder für dunkel.
- [x] Andere Ursachen prüfen: Einblenden der Leinwand, Höhenkorrektur für die Uhrleiste, Wechsel der Leistenfarbe. Im Simulator je zehn Kaltstarts filmen, Safari und Homescreen, altes und neues Symbol, Bild für Bild.
### b) Stocken
- [x] Die Leinwand läuft in Safari über eine selbst gebaute Uhr im Arbeiter (`takt.ts`), nicht fest am Bildschirm. Das kann selbst das Stocken sein.
- [x] Neuer Weg: Sonne, Strahlen, Ringe und Name vor dem Start einmal als eigene Ebenen zeichnen, dann nur noch vom Grafikchip bewegen, drehen, einblenden. Sieht genauso aus wie jetzt, auch die Zacken.
- [x] Los geht es erst, wenn alle Ebenen fertig sind. Bis zum Ende lädt und baut die App nichts Großes auf dem Hauptfaden.
- [x] Beide Wege vergleichen. Der flüssigere wird Standard, der andere bleibt auf der Messseite wählbar.

## Block 4: Klänge in der ganzen App, gleich veröffentlichen
Ob Töne passen, merkt er erst in der Praxis. Einbauen und live stellen. Die Musik selbst nicht anrühren.
### Klangwelt
- [x] Alles passt zu „Morgens am Kai“: Tonart, Instrumente (Ukulele, Marimba, Kalimba, Pfeifen, Holz, Shaker), dazu echte Dinge der Straße. Weich im Anschlag, kurz, warm. Kein Piepsen, kein Kasino. Die alten Pieptöne in `klang.ts` ersetzen.
- [x] Kleine fertige Dateien, für häufige Klänge drei bis fünf leicht verschiedene Fassungen.
### Wo etwas klingt (Vorschlag, ergänzen oder weglassen, was in der Praxis nervt)
- [x] Start: Sonnenaufgang mit leisem Meer, aufsteigender Lauf zu den Strahlen, warmer Akkord zum Namen, der in „Morgens am Kai“ übergeht. Kein Ton erlaubt: still, die erste Berührung bringt eine kurze Fassung. Kein zusätzlicher Startknopf.
- [x] Lektion: Beginn (zweimal aufs Blech klopfen), richtig, fast, falsch (freundlich), Paar gefunden. Mehrere richtige hintereinander steigen etwas in der Tonhöhe, nach einem Fehler wieder unten. Neues Wort: ganz leise.
- [x] Lektionsende: kurzes Jingle zur Sonne, fehlerfrei etwas reicher.
- [x] Halt geschafft: Stempel mit sattem Aufdruck, dann Jingle. Linie geschafft: der größte Moment der App. Neue Linie: je nach Anreise Bootstuten, Fähre oder Flugzeug.
- [x] Wiederholen: Karte links und rechts verschieden, Umdrehen, Rückgängig, alles für heute geschafft. Tagesziel und Serie: Münzen in der Tasche der Schaffnerin.
- [x] Straße: Anlassen, Fahren, Bremsen und Hupe klanglich angleichen. Einrasten an einem Halt höchstens ganz leises Holzklicken. „Stau ansehen“: leises Durcheinander aus Hupen und Motoren.
- [x] Schaffnerin: kurzes Münzklimpern, wenn sie kommt. Ihr Thema bleibt.
- [x] Umgebung je Halt, sehr leise: Meer und Möwen von der Hörseite an der Küste, im Landesinneren Vögel und Wind im Zuckerrohr, morgens ein Hahn, nachts Grillen und ab und zu ein Gecko, bei Kirchen selten eine Glocke, bei den Mag-aso-Wasserfällen Wasser. Beim Wischen weich überblenden.
- [x] Bewusst still: normales Antippen, Tabs, Scrollen, Tastatur, Fehlermeldungen.
### Regeln
- [x] Aussprache geht immer vor: Musik und Umgebung werden leiser. Nie zwei Jingles gleichzeitig. Bei Jingles tritt die Musik kurz zurück.
- [x] In Lektionen keine Musik und keine Umgebung. Auf der Prüfseite und beim Einsprechen völlige Ruhe.
- [x] Drei Schalter: Klänge, Musik, Umgebung. „Gerade kein Ton“ und der Stummschalter des iPhones gelten für alles, Musik des Nutzers läuft weiter.
- [x] Lautstärken abgestimmt und gemessen, auch für den kleinen Handylautsprecher. Kein Klang verzögert einen Tipp oder den Start, geladen wird im Hintergrund, auch offline.
- [x] Hörseite `…/?musik`: alle Klänge mit Namen und Abspielknopf.

## Block 5: Profil
- [x] Die Zeile oben mit „Profil“ und dem Zahnrad bleibt beim Scrollen fest stehen, auch unter der Uhr, mit weichem Übergang zum Inhalt. Zahnrad immer erreichbar. Kein Springen beim Überdehnen, am Desktop ebenso sinnvoll.

## Block 6: Kleinigkeiten (zuerst prüfen, was schon erledigt ist)
- [x] 1. Scrollleiste am Handy überall ausblenden: Lektionen, Fenster, Wörterbuch, Prüfseite, auch auf älteren iPhones.
- [x] 2. Harte Kante, wenn man am Lektionsende über den oberen Rand zieht. Himmel ohne Übergang weiterführen, ebenso Einstufung, Wochenrückblick, Fahrplan, Stempel, Ende von Wiederholen und Test.
- [x] 3. Holprige und überlange englische Bedeutungen glätten (71 Stück, `VORSCHLAEGE.md`). Bedeutung nicht verändern, Liste alt und neu für die Muttersprachlerin.
- [x] 4. Wörterbuch: Suche bleibt beim Tabwechsel stehen, „water“ findet tubig zuerst, Arbeitsnotizen und lange Quellen einklappen, unpassende Wortarten weglassen.
- [x] 5. Neue Wörter aus einem Set erst vorstellen, dann abfragen.
- [x] 6. Sprache beim ersten Start nach dem Handy: Deutsch bei deutschem Handy, sonst Englisch. Bestehende Nutzer behalten ihre.
- [x] 7. Wer nicht angemeldet ist, wird höchstens einmal im Monat sanft an die Sicherung erinnert.
- [x] 8. Schlusstext der „5 Minuten“, Fehlerliste im Hör-Modus, Konfetti über dem Text.
- [x] 9. Bildfehler aus `MAENGEL.md`: Schild ISLAND QUEEN nachts lesbar, Kirchenfenster in Pavia nachts, Vogelscheuche der Farm School.
- [x] 10. `VORSCHLAEGE.md` aufräumen: Gebautes raus, Offenes nach Wirkung sortiert.
- [x] 11. Entwurf für Datenschutz und Quellenangaben nur als Datei vorbereiten, mit Platzhaltern statt Name und Adresse, nicht veröffentlichen.
- Die alte Szene noch nicht löschen.

## Block 7: Aufnahmen der Muttersprachlerin
Nur wenn in `audio-eingang` eine Datei `hiligaynon-review-….txt` liegt, sonst überspringen und im Bericht erwähnen. Ablauf wie in `PRUEFEN.md`, es sind die ersten echten Aufnahmen, vom iPhone.
- [ ] Zuerst in einer Kopie testen, ob afconvert sie lesen kann (fragmentiertes MP4 mit AAC). Der Test-Chromium kann kein AAC und würde alle fälschlich aussortieren. Klappt es nicht, sicheren Weg bauen (z. B. WebKit).
- [ ] Sind auffällig viele unlesbar, bricht das Skript ab und ändert nichts.
- [ ] Erwartet bei der Datei vom 26.12.: 190 neu, 0 aussortiert, 187 in der App, 3 warten (asukar → kalamay, hunong → untat, aminhan → norte). Danach ihre Textkorrekturen übernehmen. Weicht es ab, nichts veröffentlichen und den Grund nennen.
- [ ] Bei napulo und gihapon widersprechen sich ihre Antworten, dort nichts ändern.
- [ ] Originaldatei nie verändern, löschen oder ins Repo legen.

## Prüfen und Abschluss
- [x] Volles Programm nach Block 1, 3 und 4: Abläufe, Update von der Live-Fassung, Lernstand, Simulator in Safari und vom Homescreen, übliche Android-Größe. Den Rest kurz.
- [x] Obergrenzen-Test und Messskript am Ende: Speicher, Last in Ruhe und Startzeit nicht schlechter als vorher, sonst ehrlich nennen.
- [x] Notizen aktualisieren, Auftrag ins Archiv.
- [x] Bericht kurz und ohne Fachsprache: was live ist, was nicht, Messwerte vorher/nachher in kleiner Tabelle, Links zur Mess- und Hörseite, was er morgen am Handy testen soll.

## Endmessung (2026-12-29, Mac, vorher = Tag `vor-nacht-2`, nachher = ed212c5)
| | vorher | nachher |
|---|---|---|
| Last in Ruhe (zwei Messungen, Chromium) | 5,4 / 5,0 % | 6,3 / 6,4 % |
| Speicher in Ruhe | 382 / 388 MB | 410 / 409 MB |
| Speicher am Ende der Linienwechsel | 740 MB | 689 MB |
| Längster Hänger beim Linienwechsel | 33 ms | 33 ms |
| Schnelles Wischen, längster Bildabstand (ungebremst) | 67 / 50 ms | 67 / 50 ms |

Der Zuwachs in Ruhe kommt vom Grafikteil (2,1–2,4 → 3,2–3,3 %), die Rechenzeit der Seite ist gleich. Obergrenzen eingehalten. Startzeit: siehe Block 3.
**Block 7 übersprungen:** keine Datei `hiligaynon-review-….txt` in `audio-eingang/`.
