# Prüfen: Simulator und Skripte

Browser in Skripten nur über `tests/stumm.mjs` starten. `verkehr`, `tempo`, `npm run test` und `npm run ablauf` immer ganz allein laufen lassen.

## Was wann nötig ist (Regel von Nikolas, 2026-12-25)
| Geändert | Prüfen |
|---|---|
| Nur Zeichnungen | geänderte Halte und ihre Nachbarn, einmal Handy (390×844) und Desktop (1280×800), Tag und Nacht (`foto.mjs`), dazu `npm run lint`, `npm run test`, `npm run build` |
| Texte, Oberfläche | dasselbe für die betroffenen Seiten, dazu der passende Ablauf (`node tests/ablauf/alle.mjs <name>`) |
| Lernstand, Daten, Start, Scrollen, Fahrt, Wischen | volles Programm: Update-Weg, alle Abläufe, Simulator (Safari und Homescreen), Tempo alt gegen neu |

Prüfer ohne Vorwissen: nur bei wirklich Neuem, eine Runde. Diese Tabelle geht den einzelnen Abschnitten unten vor.

## Lernstand
Realistischer Lernstand für Tests: `tests/daten/lesen.mjs` (`lernstand`, `lernstandDatei`), 26 Tage, 216 Wörter. Der Ablauf `verwechslung` nutzt ihn (Paar, „5 Minuten“, Rückblick).
Im Simulator: Lernstand als `dist/stand.json` ablegen (verschwindet beim nächsten Build), dann `node tests/simulator/fern.mjs @tests/simulator/stand.js 40`.
Vor `npm run ablauf` den Simulator herunterfahren (`xcrun simctl shutdown <Gerät>`), sonst hängen Browser beim Start.
Hohe Rechnerlast lässt `neu`, `einstufung`, `notfall` und `intro` zufällig scheitern: einzeln wiederholen (`node tests/ablauf/alle.mjs neu`), erst dann nach Fehlern suchen.
Vor jedem Veröffentlichen, das den Start oder Daten berührt, den Update-Weg prüfen: Live-Fassung als `git worktree` bauen, dann `node tests/update.mjs <altes dist> dist [a|b]` (sieben Lernstände; `a` und `b` sind je eine Hälfte und dürfen mit verschiedenem `PORT` nebeneinander laufen, je 1 Minute; 0, 5 und 21 Tage Pause, alle Einträge gleich, danach offline eine Lektion; 40 s, Simulator vorher aus). Bei Rot liegt ein Bild in `tests/ablauf/bilder/`.
Beim Veröffentlichen nie mit `| tail … && git push` verketten: Das Ergebnis des Tests geht dabei verloren und auch Rot wird veröffentlicht (am 2026-12-25 passiert). Erst Ergebnis lesen, dann pushen.
Im Simulator vor `stand.js` erst `leeren.js`: Geladene Lernstände mischen sich sonst mit dem alten. Für den Stau `m.lernstand(-21)` als `dist/stand.json` ablegen.

**Abgleich:** `node tests/abgleich.mjs <altes dist> dist` stellt den Cloud-Server örtlich nach (echte Daten verlassen den Rechner nie): altes und neues Gerät, Rückgängig, zwei Geräte gleichzeitig.
**Bedienung:** `alle.mjs rueckgaengig` (Wischkarte, Rückgängig, Tippfehler), `alle.mjs linienwechsel` (wo steht der Jeepney?), `alle.mjs tasten` (Tasten, Esc, Rückfragen, Kleinigkeiten auf der Prüfseite).

## Leistung und Stabilität
- **Obergrenzen:** `node tests/ablauf/alle.mjs grenzen` (rund 1 Minute, Teil von `npm run ablauf`, läuft allein): Elemente, Neuberechnung, Ruhe, Linienwechsel, Wischen. Die Fassung `vor-leistung` reißt sieben der neun Grenzen.
- **Messen:** `node tests/leistung.mjs [linien|wischen|ruhe|wege] [chromium|webkit]`, Schalter im Kopf der Datei (`DIST` alt gegen neu, `BREMSE=4`, `GPU=1`, `MINUTEN=10`, `SPUR=20`). Immer allein.
  Ohne Last taktet der Mac herunter und dieselbe Arbeit sieht viermal so teuer aus; deshalb hält ein Rechenkern den Takt hoch (`heizer`).
- **Gesperrter Mac-Bildschirm:** Die Testmaus in WebKit trifft dann daneben; `tests/stumm.mjs` misst das und gleicht es aus.
- Es läuft nur eine Vite-Vorschau je Projekt: „Testserver startet nicht“ heißt meist, dass noch eine eigene offen ist.

## Android
`ANDROID=1 node tests/ablauf/alle.mjs [name]`: dieselben Handy-Abläufe auf einem Pixel 7 (412×839, Chrome) statt auf dem iPhone.

## Überstehendes
`node tests/ablauf/alle.mjs ueberstand` öffnet alle Seiten in vielen Größen, auf Deutsch und Englisch, mit 0 bis 1755 fälligen Wörtern, und meldet alles, was herausragt oder abgeschnitten ist.

## Schaffnerin und Hörprobe
- `node tests/ablauf/alle.mjs schaffnerin` (Einführung, Hallo, „fällig“, neue Linie, Schalter; Teil von `npm run ablauf`), dazu
  `schaffnerin-platz` (13 Bildschirmgrößen: steht sie über alle Schritte auf den Pixel gleich, verdeckt sie etwas? 2 Minuten). Mit `GERAET=iphone` oder `d1280` nur eine Hälfte. Neue Haltungen auf `…/?schaffnerin` ansehen, groß und klein.
- `node tests/ablauf/klaenge.mjs` (stumm): welcher Klang wann ausgelöst wird, Schalter, Stille in Lektionen. `node scripts/musik/handy.mjs`: Lautheit aller Klänge ganz und ohne Tiefen, also wie am Handylautsprecher; mehr als 7 dB Unterschied heißt dort kaum hörbar.
- `schaffnerin`, `schaffnerin-platz` (d1280), `intro` und `wischen zwanzig-stau` werden im Gesamtlauf manchmal rot, weil der Mac überlastet ist (Last über 25). Einzeln nacheinander wiederholen, `GERAET=d1280` davor; erst wenn sie auch dann rot sind, ist es ein Fehler.
- `node tests/ablauf/kleinigkeiten.mjs`: Suche, neue Wörter aus Sets, Sprache beim ersten Start, Erinnerung an die Sicherung, Himmel über dem Lektionsende.
- **Während Abläufe laufen, nicht in `data/` schreiben**: Jeder Ablauf liest die Wörter beim Start, ein halb geschriebenes File lässt ihn abstürzen.
- `node tests/hoerprobe.mjs` (1 Minute, stumm): packt die Töne in Safari und Chrome aus, prüft Übersteuern, Schleife, Längen und alle Knöpfe. `node scripts/musik/bauen.mjs [name]` rechnet sie neu (10 s) und nennt Lautheit, Spitzen und wie hart die Töne anfangen; mit `messen` dahinter schreibt es keine Dateien.
- `node tests/ablauf/alle.mjs musik` (20 s): Musik der Startseite, still bis zum ersten Tipp, Wechsel zum Thema und zurück im Takt, aus in Lektion, anderen Tabs und mit Schalter. Last: `node tests/leistung.mjs ruhe webkit` mit und ohne `MUSIK=1`.
- Hörprobe, `schaffnerin` und `schaffnerin-platz` nacheinander starten, nicht zugleich: Der Mac ist sonst überlastet, und es kommen falsche Zeitfehler.
  Wie es klingt, kann ich nicht beurteilen, nur messen: Entscheiden muss er.

## Prüfseite für die Muttersprachlerin
`node tests/ablauf/alle.mjs pruefen` geht den ganzen Weg am Handy und Desktop: antworten, neu laden, zwei Tabs, verschicken, einarbeiten in eine Kopie der Daten,
`check-data`, zurückholen. `tests/pruefung.test.ts` prüft mehrere Dateien, falsche Reihenfolge und geänderte Meinungen. Eigene Datenkopie: Umgebungsvariable `DATEN`.

## Dateien seiner Freundin einarbeiten
Er legt sie in `audio-eingang/` (gitignored, nie ins Repo) und schreibt „Arbeite die Dateien ein“. Alles Weitere ohne Rückfrage:
1. `node scripts/aufnahmen.mjs einarbeiten`: Antworten und Aufnahmen aus allen Dateien, zweimal einlesen schadet nicht, das Neueste gilt. Ausgabe ganz lesen: fehlende Teile einer Sendung, „wartet“.
2. Korrekturen aus `data/pruefung/offen.json` von Hand übernehmen (auch in Beispielen und anderen Sätzen), dort löschen; danach `node scripts/aufnahmen.mjs stand` (schaltet Aufnahmen frei, die auf die Korrektur warten).
3. `node scripts/aehnliche-liste.mjs`, `npm run check-data`, `npm run test`.
4. `node scripts/aufnahmen.mjs veroeffentlichen` (Töne in den Zweig `ton`), **dann** `data/` committen und `main` veröffentlichen, sonst fehlen der App die Dateien.
5. Ihm die Kontrollseite öffnen: Server `kontrolle` aus `.claude/launch.json` (http://localhost:4300, hier ist Ton gewollt, nur er startet sie). „Falsch“ wirft die Aufnahme sofort raus und stellt sie bei ihr wieder auf offen.
   Danach Schritt 4 noch einmal.
- Alles von einer Person entfernen: `node scripts/aufnahmen.mjs entfernen <Name>`, dann Schritt 4. Ihre späteren Dateien werden nicht mehr benutzt.
- Die alten `*.m4a` in `audio-eingang/` sind die verworfenen Rohaufnahmen: nie benutzen.
- Bricht das Skript ab, ist nichts geändert. Nur wirklich kaputte Aufnahmen werden aussortiert.

## Ton prüfen (immer mit künstlicher Stimme, nie mit dem echten Mikrofon)
- `node tests/ton-weg.mjs` (nach `npm run build`, 80 s): einsprechen, schließen, offline, senden, einarbeiten, hören, aussortieren, löschen, alles in einer Kopie des Projekts.
- `node tests/ton-testbau.mjs <Ordner> && node tests/ablauf/hoeren.mjs <Ordner>` (1 Minute): Höraufgaben in Lektion und Wiederholen, „Gerade kein Ton“, Aufnahme nicht zu laden. Den Testbau nie veröffentlichen.
- `node tests/update-pruefung.mjs <altes dist> <neues dist>`: Ihre Antworten überstehen das Update.
- Simulator: `fern.mjs @tests/simulator/einsprechen.js` schaltet das künstliche Mikrofon ein, danach mit echten Tipps bedienen (Safari gibt Ton sonst nicht frei). Gleich nach dem Hochfahren reagiert er bis zu einer Minute nicht.
- Der Test-Chromium kann kein AAC: Abspielen immer in WebKit prüfen.

## iPhone-Simulator
- Immer in Safari **und** als App vom Homescreen: beide verhalten sich bei Uhrleiste, Tastatur und Höhe verschieden und haben getrennte Lernstände. Gerät „iPhone 17“, erst `npm run build`, dann Server
  `simulator` aus `.claude/launch.json` (http://localhost:4185/, stumm, nicht anmelden). Es läuft immer nur eine Vorschau: vor `npm run ablauf` beenden.
  Helfer in `tests/simulator/`: `fern.mjs '<JavaScript>'` führt etwas in der sichtbaren App aus, `fern.mjs @tests/simulator/lektion.js 60 10` löst Aufgaben der
  offenen Lektion, ebenso `@…/starten.js` (Lektion öffnen) und `@…/frisch.js` (nach einem Build die neue Fassung holen); `rundgang.mjs <Geräte-ID> bogen.png` fährt 17 Stationen ab und fotografiert sie; `film.mjs` macht aus einer Aufnahme (`xcrun simctl io booted recordVideo`) einen Bilderbogen. Der Simulator rechnet mit der
  Leistung des Macs: **ob etwas auf dem echten iPhone flüssig läuft, belegt er nicht.**
  Der Mac hat 8 GB: nur ein Simulator zugleich und nichts Schweres daneben, sonst dauert alles Minuten und Tests scheitern an der Zeit.
  Auf Seite 2 des Homescreens liegen drei Symbole „Hiligaynon“ (das mit dem neuen Logo, Sonne halb im Meer, bei 277, 580 ist frisch und leer); das in der zweiten Reihe links (111, 580) ist der Teststand. Seite 2 erreicht man mit `touch_path` (sechs Punkte zu je 40 ms); ein einfaches `swipe` greift oft nicht.
  Hohe Bauten immer in der Homescreen-App ansehen: Dort liegen Uhrleiste und schwarze Insel über dem oberen Rand der Szene (`STIL.md` 32).
  Stolperstellen: Beide Apps dort haben nur Teststände (dürfen weg). `fern.mjs` erreicht nur die App, die gerade zu sehen ist. Zum Homescreen-App-Beenden
  `xcrun simctl terminate booted com.apple.webapp`. Nach dem Drehen gelten Tippkoordinaten quer, bis neu gestartet wird: vorher ein Bildschirmfoto.
  Geräte: „iPhone 17“, klein „iPhone 17e“, groß „iPhone 18 Pro Max“ (alle freigegeben). Verweigert die Steuerung ein Gerät, ihn um die Freigabe im
  Simulator-Bereich bitten und das Gerät auch nicht über Skripte steuern. Tippen auf Safari- und Homescreen-Knöpfe braucht `duration: 0.12`, danach einige Sekunden warten.
  Neu anlegen in Safari: Seitenmenü links in der Adressleiste → Teilen → Mehr anzeigen → Zum Home-Bildschirm. Intro erneut zeigen:
  `sessionStorage.removeItem('intro')` und neu laden.

## Szene und Intro
- Läuft schon eine Vorschau dieses Projekts (Port 4185), startet `npm run ablauf` keine zweite: `URL_APP=http://localhost:4185/ npm run ablauf`. Ausgabe ganz lesen, nicht nur das Ende.
- **Strand:** `node tests/szene/strand.mjs [bilderordner] [linie:halt,…]` (1 Minute): steht an Land etwas unter der höchsten Welle? Alle Strandhalte, tags und nachts; mit Ordner je ein Bild mit der Welle als roter Linie.
- **Wischen:** `node tests/ablauf/alle.mjs wischen` (vier Teile: `bedienung`, `haften` (bleibt der Jeepney auf der Straße, tags und nachts), `zwanzig`, `zwanzig-stau`; einzeln mit `GERAET=iphone node tests/ablauf/wischen.mjs bedienung`), `node tests/szene/blaettern.mjs [pfeile|wischen] [0|1|2]` (Bildrate über fünf Halte, viermal
  gebremst, 0 ohne Stau, 1 langer Stau, 2 langer Stau nachts; allein laufen lassen). Stand 26.12. mit langem Stau: längster Hänger 33 ms (am 25.12. 83 ms, davor bis 750 ms).
  Der Testfinger schickt seine Ereignisse an das Element unter dem Finger, wenn das getroffene mitten im Wisch neu gezeichnet wurde (so macht es ein echter Finger); vorher war `wischen/d1280` in 3 von 7 Läufen grundlos rot.
- **Was man beim Wischen sieht:** `GPU=1 node tests/szene/wischspur.mjs` (allein, 30 s; `DIST=<Ordner>` für alt gegen neu): zählt die Bilder, die der Browser wirklich zeigt. `node tests/szene/wischfilm.mjs <Ordner>`: Bilder mitten aus der Fahrt. **Messseite:** `node tests/szene/messen.mjs [webkit|chromium]` (40 s).
- **Tempo beim Wischen:** `node tests/szene/wischtempo.mjs` (45 s, allein): Rollt sie lang und weich aus, steht sie am Ende wirklich, hängt nichts? `BREMSE=2` oder `4`, `ZEIGEN=1` zeigt jedes Bild. **Leere Stellen bei vollem Rechner:** `node tests/szene/wischen-stockend.mjs` (70 s): stellt Aussetzer nach, die sonst nur selten vorkommen. Trifft den Fehler nicht in jedem Lauf: nach Änderungen an `portionen.ts` oder `wischen.ts` mit mehreren Saaten (`5 9 31 77`) laufen lassen. **Am Straßenende:** `node tests/szene/strassenende.mjs` (25 s): Mehrere kräftige Wische dürfen die Straße nicht weit hinausschieben. **Wasser unter dem Finger:** `node tests/szene/wasser-finger.mjs` (25 s).
- **Scrollen messen:** `fern.mjs @tests/simulator/scrollmessen.js`: Beim Scrollen und Dehnen darf nichts seine Größe ändern oder springen.
- **Zugeklappter Mac:** Tests laufen dann in Zeitüberschreitungen. Sind mehrere Abläufe rot, zuerst `pmset -g log | grep -E "Entering Sleep|Wake" | tail` ansehen, dann einzeln wiederholen.
- **Wischen im Simulator:** Eingespielte Wische (`swipe`) stocken beim Anfassen bis zu 1 s, im alten wie im neuen Stand; das ist der Simulator. Tempo nur mit Wischen messen, die ein Skript in der Seite selbst auslöst, und immer alt gegen neu.
- **Bildrate in Safari:** `node tests/simulator/fern.mjs @tests/simulator/blaettern.js 60` (Homepage offen, 20 s; je Fassung mindestens dreimal, die Werte schwanken). Chrome und Safari haben
  verschiedene Schwächen: Eine Verbesserung in dem einen kann den anderen langsamer machen, deshalb immer beide messen, alt gegen neu.
- **Szene prüfen** (Dev-Server muss laufen, Skripte in `tests/szene/`, lange Läufe mit `caffeinate -i` davor):
  `luecken.mjs [linien] [--groesse=1208x330,iPhone,110%]` (Löcher, harte Kanten, leerer Vordergrund, Schwebendes), `naehte.mjs [linien]`,
  `start.mjs` (Startknopf ohne Scrollen ab 1200×580), `verkehr.mjs`, `tempo.mjs 1:0` (Linie:Halt, gebremster Prozessor), `foto.mjs` (Bilder
  nach Liste), `bogen.mjs` (mehrere Bilder auf einen Bogen), `gipfel.mjs` (ist der Kanlaon frei zu sehen?), `fahrzeuge.mjs ziel.png [1s,2r]` (alle Arten im Gegenverkehr auf einem Bogen; `s` und `r` schicken die seltenen vorbei), `boote.mjs` (Boote als Bildfolge), `boote-vergleich.mjs` (gehobene Boote und Fahnen gegen die Zeichnung, `--ganz --zeit=21 --webkit`), `folge.mjs` (Intro samt Übergang als Bildfolge),
  `intro-tempo.mjs` (Intro bei gebremstem Prozessor, nach `npm run build`). `luecken` und `naehte` dürfen zu zweit laufen (Linien aufteilen); `verkehr`, `tempo`, `npm run test` und `npm run ablauf` immer ganz allein (sonst Zeitüberschreitungen).
  `luecken` über alle Linien dauert zu zweit rund 10 Minuten: im Hintergrund starten.
  Linien durch Leerzeichen trennen (`luecken.mjs 1 2`), nicht durch Kommas. Bilder ohne Jeepney: `"ohne":["jeep"]` in der Liste für `foto.mjs`. Während ein
  Prüfskript läuft, keine Quelldateien ändern und keine Bilder aufnehmen, sonst lädt die Szene neu oder läuft in Zeitüberschreitungen.
- Anfang des Intros ansehen: `node tests/szene/folge.mjs bild.png 'zeit=12&fassung=kraft|zeit=12&fassung=ruhig' -0.34 1.6 12 240 390x844` (quer: `365 1280x800`). Die neuen
  Fassungen beginnen bei −0,34 s.
- **Start vom Homescreen filmen:** `xcrun simctl io booted recordVideo`, dazwischen die App mit `xcrun simctl terminate booted com.apple.webapp` beenden. Ein echter Kaltstart ist es erst, wenn die App vorher gut 100 s offen war und
  danach 20 s vergehen; gleich nacheinander gestartet sieht alles besser aus. Mindestens drei Starts, die Schwankung ist groß. Das Startbild speichert iOS nur beim Anlegen des Symbols.
- **Stolperstelle:** `preview_start` öffnet die App auch im Browser-Bereich der Desktop-App; `fern.mjs` steuert dann diesen statt des Simulators. Den Tab gleich schließen.
- **Startanimation vergleichen:** `node tests/szene/intro-vergleich.mjs bild.png [zeiten] [BxH] [dichte] [webkit]` legt Leinwand und Ebenen nebeneinander samt Unterschied (Dev-Server). Flüssigkeit im Film:
  `bash tests/simulator/intro-messen.sh <Gerät> <Ordner> <Anzahl> ebenen leinwand`, auswerten mit `node tests/simulator/filmtakt.mjs film.mp4 [--farben]`. Der erste Start nach einem Neubau ist unbrauchbar (lädt alles neu).
- `node tests/szene/intro-last.mjs`: Rechenzeit der Grafikkarte je Bild, alle Fassungen im Vergleich (Dev-Server muss laufen).
- Ist der Mac durch andere Programme belastet, dauert der Aufbau der Straße länger; `intro.mjs` rechnet diese Zeit heraus und nennt sie.
  Laufen beim ganzen `npm run ablauf` wechselnde Abläufe in Zeitgrenzen (Last über etwa 20, siehe `uptime`), die roten einzeln nacheinander wiederholen:
  `node tests/ablauf/alle.mjs intro`. Bleibt einer allein rot, ist es ein echter Fehler. Nie zwei Durchläufe gleichzeitig starten.

- **Szene alt gegen neu:** alte Fassung als `git worktree`, dort einen zweiten Dev-Server auf anderem Port, dann `URL_SZENE=http://localhost:<Port> node tests/szene/tempo.mjs 4:15 …` im Wechsel mit neu. Der letzte Halt einer Linie geht nicht (kein Weiterfahren).
  Stand nach den neuen Schiffen: rund 5 bis 15 % mehr Teile, Fahrt und Stand praktisch gleich (längster Hänger 100 bis 167 ms, vorher 83 bis 167).
- Die Stau-Testseite zeigt gebaute Dateien: nach Änderungen an der Szene erst `npx vite build --config strasse-prototyp/stau/vite.config.ts`.

## Stau (App und Testseite)
- `node tests/szene/stau-ansehen.mjs`: „Stau ansehen“ hin und zurück, viermal gebremst: längstes Bild, wie lange die Szene leer ist (`RUNDEN=10`, je Runde 12 s, allein).
- `node tests/szene/stau-app-tempo.mjs`: Bildrate in der echten App vom Intro über die Kamerafahrt bis zum Stand (Vorschau 4185, allein laufen lassen, 40 s).
- Bauen und stumm ansehen: `npx vite build --config strasse-prototyp/stau/vite.config.ts`, dann `npx vite preview --config … --port 4292`. Nur `npm run stau` (Port 4290) kann hupen, wenn man den Schalter anmacht.
- `URL_STAU=http://localhost:4292 node tests/szene/stau.mjs [fahrt|ueberspringen|loesen|blaettern|blasen]`: Bedienung, Blasen, Kamera endet genau in der normalen Ansicht (40 s).
- `URL_STAU=… node tests/szene/stau-tempo.mjs 1:0 2:6`: Bildrate der Kamerafahrt und der Fahrt mit und ohne Stau. Ganz allein und nur bei ruhigem Mac (`uptime`), sonst misst man die Last.
- `node tests/szene/stau-streifen.mjs bild.png linie:halt:tage:saat:uhrzeit …`: der ganze Stau als Streifen, zum Ansehen von Abständen und Gedränge.
- `node strasse-prototyp/stau/bilderreihe.mjs`: alle Stufen an Jaro, Passi und Oton als Bild (`strasse-prototyp/stau/bilder/`, nur lokal).
- `npx vitest run tests/stau`: Stufen, Reihenfolge, Abstände, Sprüche; Ereignisse aus dem Lernstand, der dabei gleich bleibt (`stau-app.test.ts`).
- `node tests/ablauf/alle.mjs stau`: in der echten App Kamerafahrt, Lektion und Stopp mit Auflösen, Schalter, Ladefehler, absichtlicher Absturz, Prüfseite.
- Immer auch im Simulator ansehen: `overflow-x: clip` plus Verschieben schneidet nur auf iOS oben ab, WebKit in Playwright zeigt das nicht.
