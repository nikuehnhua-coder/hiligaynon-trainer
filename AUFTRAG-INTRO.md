# Vierter Auftrag: Ladebild, Logo, Intro, Strandwellen, Wischen durch die Halte (von Nikolas, 2026-12-25)

**Fertig am 2026-12-25.** Das Logo geht in `AUFTRAG-LOGO.md` weiter. Offen für ihn: Wischen und Intro am echten iPhone nachfühlen.

**Reihenfolge:** `AUFTRAG.md` (Lernen) → `AUFTRAG-DANACH.md` (Bedienung) → `AUFTRAG-STAU.md` (Stau in die App) → dieser. Jeden vollständig, erst dann den nächsten.
Zweifel selbst entscheiden, in `FRAGEN.md` schreiben, weitermachen. Nach jedem Punkt sichern. Tests stumm, Lernstand unverändert.

## 1. Ladebild ersetzen
Das Ladebild mit dem Jeepney auf der Straße ist irreführend: sieht aus wie die fertige Szene ohne Details, man denkt, die App hängt (auch eine Testperson).
- [x] Nicht mehr wie die Szene: kein Jeepney, keine Straße, keine Landschaft
- [x] Sofort als Laden erkennbar: durchgehende Bewegung und echter Fortschritt. Sein Vorschlag: ruhiger einfarbiger Hintergrund, Mitte die Sonne aus dem Intro, ihre acht Strahlenbündel leuchten nacheinander auf, je weiter das Laden ist, darunter klein „Lädt …“
- [x] Ist alles bereit, geht die Sonne weich an ihren Platz am Himmel und die Szene erscheint, nachts wird sie zum Mond
- [x] Direkt nach dem Intro bleibt dessen Sonne stehen und zeigt den Fortschritt. Nie zwei verschiedene Bilder hintereinander. Kamerafahrt durch den Stau erst, wenn die Szene ganz da ist
- [x] Lädt es sehr kurz, erscheint gar nichts. Beim Linienwechsel bleibt die alte Szene stehen, bis die neue fertig ist, wenn technisch möglich. Dauert es ungewöhnlich lange, sagt der Text das freundlich
- [x] Prüfen mit langsamem Internet und gebremstem Gerät. Prüfer ohne Vorwissen am Standbild: Lädt die App, ist sie fertig oder hängt sie?

## 2. Logo vereinfachen
Jetziges Logo zu kompliziert, zu rund, wie ein KI-Bild (Glanzpunkte, abgeschrägte Kanten, viele Ringe, Lichtstreifen im Wasser). Wieder mehr wie das alte (vor dem 24.12., Verlauf von `public/icon.svg`).
- [x] Motiv fest: philippinische Sonne geht über dem Meer unter, etwa halb verschwunden. Flache Sonne, kantige gerade Strahlen, wenige klare Wellen
- [x] Der orange Kreis hinter der Sonne, der die Strahlen umrahmt, fällt weg. Hintergrund eine ruhige Fläche
- [x] Wenige klare Formen, drei bis vier Farben, harte saubere Kanten. Keine Glanzpunkte, Verläufe, Schatten, kein 3D. Wie ein gutes Druckzeichen von einem Grafiker
- [x] Kein Schriftzug, auch nicht „HIL“
- [x] Funktioniert einfarbig, in 32 Pixeln sofort erkennbar
- [x] Vier deutlich verschiedene Fassungen (Farben, Strahlenform, Wellen, Ausschnitt). Prüfseite: groß, klein, einfarbig, neben dem alten Logo, zwischen anderen App-Symbolen
- [x] **Noch keins einbauen.** Er wählt selbst, weil er die App für ein neues Symbol am iPhone neu anlegen muss

## 3. Intro: kantiger und schneller
Prinzip bleibt: Strahlen kommen riesig vom Bildrand und ziehen in einer Spirale von mir weg in die Tiefe. Aber Formen zu rund, wie glänzende Schläuche, passen nicht zum Stil.
- [x] Strahlen in der Form der fertigen Sonnenstrahlen: lange, spitz zulaufende Klingen mit klaren Kanten; erkennbar, dass genau diese später an der Sonne sitzen
- [x] Flächen wie in der Straßen-Szene: drei bis vier klare Tonstufen mit scharfer Grenze. Keine Glanzflecken, weichen Verläufe, Wurstenden
- [x] Bewegung bleibt fließend und elegant; Strahlen dürfen sich in der Kurve biegen wie ein Band
- [x] Kein Verschmelzen zum Klumpen: Scheibe entsteht in der Tiefe, Strahlen drehen sich ein und rasten nacheinander an ihrem Platz ein
- [x] Insgesamt etwa 3 s statt gut 4, samt kurzem Standbild von knapp 1 s mit dem Namen. Übergang in die Szene höchstens 0,7 s
- [x] Sonne in Intro, Ladebild und Lektionsende an diese klare Form anpassen, aus einem Guss, passend zu den Logo-Entwürfen
- [x] Jetzige Fassung bleibt auf der Prüfseite zum Vergleich. Neue einbauen

## 4. Wellen und Lagerfeuer
- [x] Roxas City: Wellen laufen in Leute und Lagerfeuer. Ebenso Sipalay und Beach School auf Linie 2. In Sipalay brennt das Feuer nachts nicht
- [x] Menschen, Feuer, Stände, Liegen, Boote an Land mit Abstand zur höchsten Welle; sonst Strand breiter oder Welle läuft weniger weit aus
- [x] Alle Strandstationen der fünf Linien per Skript über einen ganzen Wellenablauf, tags und nachts. Regel in `STIL.md`

## 5. Durch die Halte wischen
Am Handy auf dem Straßenbild (oben, nicht im unteren Bereich) nach links und rechts wischen, um andere Halte anzusehen. Bisher nur kleine Pfeile.
- [x] Bild folgt dem Finger direkt, rastet beim Loslassen weich am nächsten Halt ein. Kurzer schneller Wisch = ein Halt, kräftiger darf mehrere überspringen
- [x] Am Anfang und Ende der Linie leicht nachgeben und zurückfedern
- [x] Text unter dem Bild wechselt mit. Pfeile bleiben und verhalten sich genauso. Jeepney bleibt an seinem Halt, mit einem Tipp zu ihm zurück
- [x] Gemeinsame Bewegung mit dem Stau: Er steht auf derselben Straße, man zieht an ihm entlang zu früheren Halten. Er darf das Wischen nirgends blockieren
- [x] Hoch- und Runterscrollen klappt weiter, auch wenn der Finger auf dem Bild beginnt; Antippen von Schildern, Fahrzeugen, Sprechblasen auch. Ein Wisch löst nie einen Tipp aus
- [x] Desktop: Ziehen mit der Maus und waagerechtes Wischen auf dem Trackpad

## 6. Ruckler zwischen den Halten
- [x] Beim Blättern kleiner Ruckler. Vermutung: Vorgezeichnet wird nur der Halt rechts, nie der links (`setFenster` in `SzeneNeu.tsx`). Zuerst nachmessen
- [x] Immer beide Nachbarn fertig, bevor man sie braucht; in kleinen Portionen vorbereiten, wenn nichts passiert; weit Entferntes wieder entfernen (Speicher am iPhone)
- [x] Schnelles Wischen über fünf Halte in beide Richtungen, mit und ohne langen Stau, tags und nachts. Bildrate vorher und nachher, gebremstes Gerät und iPhone-Simulator

## Abschluss
- [x] Alle Tests, auch im iPhone-Simulator. Dann veröffentlichen
- [x] Bericht kurz, ohne Fachsprache: Weg zur Prüfseite für Logo und Intro, und was er am echten iPhone nachfühlen soll
