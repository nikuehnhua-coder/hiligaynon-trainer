# Auftrag: Teil 3 von 3 (2026-12-24) – iPhone-Simulator, App-Logo, Intro

**Alles abgeschlossen und online (2026-12-24)**, auch der Nachtrag (Abschnitte 5–10). Einziger Rest: der helle Schimmer beim Kaltstart in Abschnitt 5.
Der nächste Auftrag ersetzt diese Datei. Angekündigt, aber noch nicht bestellt: eine Kamerafahrt durch die Szene nach dem Intro.

**Abhaken erst, wenn das Ergebnis im Bild gesehen wurde.** Nach jedem Punkt committen. Bilder sparsam: nur die betroffene Stelle als kleiner Ausschnitt, mehrere
verkleinert auf einen Bogen (`bogen.mjs`). Was ein Skript prüfen kann, prüft das Skript. Geprüfte Bilder nicht noch einmal öffnen. Alles stumm, auch im Simulator.
Im Zweifel selbst entscheiden und in `FRAGEN.md` notieren. Bleibt, weil gelobt: Kirchen, Markt, Reisfeld, Kanlaon und Boote.

*Der Text des ersten Auftrags brach bei „Darunter erscheint ruhig der App-Name“ ab. Der fehlende Teil kam als Nachtrag und steht unten.*

## 0. Vorab
- [x] CLAUDE.md, STAND.md, STIL.md, MAENGEL.md, AUFTRAG.md gelesen
- [x] Pavia: „FINISH“-Tor gerade und glaubwürdig über die Bahn

## 1. iPhone-Simulator
- [x] Startet er? Notiz in STAND.md korrigieren (Laufzeit iOS 27.3 ist da)
- [x] Eigener Teststand, nur lokale Adresse, nicht angemeldet, stumm
- [x] Durchgang in Safari: Startbildschirm, Statusleiste, untere Leiste, Zoomsperre, Fahrt
- [x] Komplette Lektion, Tastatur beim Tippen
- [x] Drehen, Wechsel in eine andere App und zurück
- [x] Dasselbe als App vom Homescreen
- [x] Auffälliges behoben
- [x] CLAUDE.md: Änderungen an der Handy-Ansicht immer auch im Simulator prüfen (Flüssigkeit auf echtem iPhone ist damit nicht belegt)

## 2. App-Logo
- [x] Drei deutlich verschiedene Varianten (Sonne über Meer, Sonne mit Jeepney-Silhouette, Sonne allein): Licht, Schatten, Tonstufen, warme Farben,
      philippinische Sonne mit acht Strahlenbündeln, verwandt mit der Sonne am Lektionsende, ganz klein erkennbar, im Zweifel ohne Schrift
- [x] Prüfseite: nebeneinander in 1024, 180, 60, 32, rund und abgerundet zugeschnitten
- [x] Beste eingebaut, die anderen beiden bleiben auf der Prüfseite
- [x] Alle Fassungen neu: Browser-Tab, iPhone-Homescreen, Android samt zuschneidbarer Fassung mit genug Rand, Installations-Icons, Hintergrund- und Themenfarben
- [x] Icon auf dem Homescreen des Simulators zwischen anderen Apps, hell und dunkel
- [x] Geprüft, ob der Lernstand beim Entfernen und Neu-Hinzufügen sicher ist; Anleitung (zuerst: woran man die vollständige Synchronisierung erkennt)

## 3. Intro beim Öffnen (keiner der drei abgelehnten Entwürfe)
- [x] Anfang: goldgelbe Tropfen im Strudel, ziehen sich beim Beschleunigen lang, werden beim Abbremsen rund, verschmelzen weich und lösen sich.
      Keine starren Balken, kein Konfetti, kein Ladekringel
- [x] Mitte: Strudel wird enger, zuerst die Scheibe, dann acht Strahlenbündel nacheinander weich nach außen, leichtes Nachfedern
- [x] Ende: 1–2 s lebendiges Standbild: sanftes Glühen, minimales Atmen, Lichtschimmer; darunter ruhig der App-Name
- [x] Eigene Ergänzung: Antippen überspringt, „Bewegung reduzieren“, nur beim echten Öffnen, weicher Übergang in die App, hält das Laden nicht auf
- [x] Im Browser (Handy, Desktop) als Bildfolge und im Simulator (Safari und Homescreen) geprüft

## 4. Abschluss
- [x] Tests und Prüfskripte laufen (stumm; Lücken und Nähte nur Linie 2), Lernstand unverändert
- [x] STAND.md, FRAGEN.md, CLAUDE.md, STIL.md aktualisiert
- [x] Veröffentlicht
- [x] Bericht kurz, ohne Fachsprache, ehrlich

---

# Nachtrag zu Teil 3: der fehlende zweite Teil (2026-12-24)
Grundlage bleibt, was schon gebaut ist (Simulator, Logo, Strudel, Sonne, Standbild). Passendes nur prüfen, Fehlendes ergänzen, Abweichendes anpassen.
Bilder sparsam, alles stumm, regelmäßig Zwischenstände sichern. Kamerafahrt durch die Szene ist **nicht** dran (eigener Auftrag).

## 5. Intro: der fehlende Teil
- [x] „Hiligaynon“ ruhig unter der fertigen Sonne, in der Schrift der App
- [x] Übergang: Sonne wandert an ihren Platz am Himmel der Szene und wird zur Sonne der Szene, ohne Sprung in Größe, Farbe, Position; die Szene taucht dahinter auf
- [x] Stimmt morgens, mittags, abends und nachts (Nacht: aus der Sonne wird der Mond, Lichter gehen an); Hintergrund geht weich in den Himmel der Uhrzeit über
- [x] Handy und Desktop; ohne sichtbare Szene ein weicher, einfacher Übergang
- [x] Strudel, Sonne, Standbild zusammen 3,5–4,5 s, danach höchstens 1 s Übergang
- [x] Antippen oder Taste überspringt sofort, auch im Übergang; danach alles bedienbar
- [x] Nur bei Neustart, nicht beim Zurückwechseln oder Tab-Wechsel
- [x] Laden im Hintergrund, Standbild läuft bei langem Laden ruhig weiter, Zeichnen der Szene ruckelt nicht hinein
- [ ] Kein weißes oder leeres Aufblitzen, auch vom Homescreen: im Browser erreicht; beim Kaltstart vom Homescreen bleibt etwa jedes zweite Mal ein heller
      Schimmer von rund 0,15 s (siehe `MAENGEL.md`)
- [x] „Bewegung reduzieren“: nur fertige Sonne mit Namen, blendet weich über
- [x] Anschluss für eine spätere Kamerafahrt vorbereitet

## 6. Zweite Fassung zum Vergleich
- [x] Zweite Fassung mit deutlich anderer Bewegung, gleiche Grundidee
- [x] Prüfseite: beide nebeneinander und nacheinander, Knöpfe „nochmal“, halbe Geschwindigkeit, Tageszeit
- [x] Die bessere ist in der App

## 7. Eine Sonne für alles
- [x] Sonne am Lektionsende hat dieselbe Form, Strahlen, Farben; Meer, Inseln, Boot und Aufklappen bleiben
- [x] Logo, Intro, Lektionsende nebeneinander kontrolliert

## 8. Ladebildschirm der Straße
- [x] Vereinfachter Island Queen statt Kleinbus, sofort als derselbe erkennbar
- [x] Kann nie hängen bleiben (Datei fehlt, kein Internet, Zeichenfehler): nach kurzer Zeit einfache Ansicht zum Weiterlernen
- [x] Nie hektisch nach dem Intro: Sonne bleibt stehen, bis die Szene da ist

## 9. Prüfen
- [x] Bildfolge Intro + Übergang mit mindestens 20 Bildern, Tag und Nacht
- [x] Tempo gebremst gemessen
- [x] Homescreen-Start als Video Bild für Bild, Zurückwechseln
- [x] Durchgang im Simulator, Safari und Homescreen, kleines und großes iPhone: Lektion bis zum Ende, je Linie mindestens drei Stationen (dabei Pavia, Oton,
      Cabatuan, Janiuay, Bacolod); Auffälliges behoben
- [x] Prüfer ohne Vorwissen sieht Logo und Intro an, Berechtigtes behoben

## 10. Abschluss
- [x] Alle Tests und Prüfskripte, Fahrt mindestens so flüssig wie vorher, Lernstand unverändert
- [x] STIL.md, STAND.md, CLAUDE.md, FRAGEN.md aktuell, veröffentlicht
- [x] Bericht: Neues, Prüfseite öffnen, Icon sicher aufs iPhone, was er am iPhone prüfen soll, was nicht geschafft ist
