# Nächster Auftrag: Drei Verbesserungen an der Bedienung (von Nikolas, 2026-12-25)

Erst anfangen, wenn „Lernen und Wiederholen“ (`AUFTRAG.md`) abgeschlossen und gesichert ist. Zweifel selbst entscheiden, in `FRAGEN.md`
schreiben, weitermachen. Nach jedem Punkt Zwischenstand sichern. Alle Tests stumm, Lernstand unverändert.

## 1. Übersichtskarte am Desktop
Karte unten rechts auf der Startseite: Serie, XP, Wörter, Knöpfe „102 Wörter wiederholen“ und „Einstufungstest“.
- [ ] Fehler: In flachen Fenstern (bis 760 px Höhe, normales MacBook) stehen die Knöpfe nebeneinander; bei dreistelliger Zahl ragt „Einstufungstest“ rechts heraus. Nachstellen: 1280 × 700, 102 fällige.
- [ ] Nicht nur verschieben, sondern neu gestalten: aufgeräumt und wertig. Bisher alles gleich wichtig und zusammengequetscht.
- [ ] Rangfolge: „Wiederholen“ ist Hauptsache und bekommt Platz. Einstufungstest klein (z. B. Textlink) oder an passenderer Stelle, aber auffindbar.
- [ ] Serie, XP, Wörter auf einer Linie: gleich große Symbole, gleiche Abstände, gleiche Schriftgröße (bisher XP-Ring größer, Beschriftungen nicht auf einer Höhe).
- [ ] Passt in Höhe, Abständen, Rundungen zur Karte links daneben.
- [ ] Nichts ragt heraus oder wird abgeschnitten: 0, 1, 99, 282, 1755 fällige, dreistellige Serie, Deutsch und Englisch, Breiten 900–1920, Höhen 600–1100. Mit Skript prüfen, in die Tests aufnehmen.
- [ ] Mit demselben Skript alle anderen Seiten nach überstehenden Elementen absuchen und beheben.

## 2. Scrollen am Handy
Wirkt starr: rollt nicht schön aus, stoppt oben und unten hart. Soll sich anfühlen wie eine gute iPhone-App.
- [ ] Am Rand weich dehnen und zurückfedern. Zurzeit absichtlich aus (`styles.css`, „kein Gummiband“, `overscroll-behavior: none`). Eingebautes Verhalten wieder einschalten, nicht nachbauen.
- [ ] Prüfen, was das Ausrollen stört: eigene Scrollbefehle, Berührungsregeln, schwere Zeichnungen, feste Ebenen. Messen, ob die Szene beim Scrollen Bilder verschluckt.
- [ ] Auch kurze Seiten geben beim Ziehen leicht nach, vor allem die Startseite.
- [ ] Beim Dehnen nie eine falsche Farbe: oben Himmel in aktueller Farbe (Tag und Nacht), unten Seitenfarbe. Kein weißer Rand, keine Lücke unter der unteren Leiste, die Leiste bleibt fest.
- [ ] Waagerechte Linienauswahl und aufklappende Fenster rollen und federn genauso.
- [ ] Unverändert: kein Zoom, kein seitliches Verrutschen, kein Neuladen durch Herunterziehen, Wischen durch die Szene, Tastatur in Lektionen, volle Bildhöhe als Homescreen-App.
- [ ] Im iPhone-Simulator prüfen (Browser und Homescreen-App), Ausrollen und Zurückfedern als Bildfolge ansehen. Im Bericht sagen, was er auf dem echten iPhone nachfühlen soll.

## 3. Symbole der unteren Leiste
Lernen, Vokabeln, Wörterbuch, Profil waren Platzhalter: verschieden schwer, austauschbar, nicht im Stil der App.
- [ ] Vier neue einfache Symbole als Satz: gleiche Größe, Gewicht, Ecken, Linien. Klar und flächig wie die Straßen-Szene, kein Glanz, keine Verläufe.
- [ ] Ohne Text verständlich, mit Eigenem. Seine Vorschläge, gern besser: Lernen = kleiner Jeepney (Seite oder vorn); Vokabeln = zwei Karteikarten; Wörterbuch = Buch mit Lesezeichen, klar anders als die Karten; Profil = Person mit dem Strohhut aus der Szene oder Stempelheft.
- [ ] Zwei Zustände: ruhig einfache Form, ausgewählt gefüllt mit ein, zwei App-Farben. Beim Antippen kurze kleine Bewegung (Jeepney federt), unter 0,5 s, aus bei „Bewegung reduzieren“.
- [ ] Rote Zahl an „Vokabeln“ verdeckt das halbe Symbol: kleiner, sauber an die Ecke. „99+“ lesbar, ohne das Symbol zu verdecken.
- [ ] Gelber Kasten um den ausgewählten Punkt wirkt schwer: leichter, wenn das besser aussieht.
- [ ] Drei Sätze entwerfen, in echter Größe an Handy und Desktop vergleichen, besten einbauen. Die anderen beiden auf die Prüfseite, damit er wechseln kann.
- [ ] Dieselbe Formensprache für Flamme, XP-Ring, Buch in der Übersichtskarte und andere kleine Platzhalter-Symbole.

## Prüfen und Abschluss
- [ ] Prüfer ohne Vorwissen sieht die vier Symbole ohne Text und sagt, was sie bedeuten. Liegt er falsch: überarbeiten.
- [ ] Alle Tests, Handy, Desktop, iPhone-Simulator. Dann veröffentlichen, ohne den Stau.
- [ ] Bericht kurz und ohne Fachsprache.
