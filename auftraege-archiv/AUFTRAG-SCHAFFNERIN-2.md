# Auftrag: Schaffnerin zweite Fassung und Musik „Morgens am Kai“ (2026-12-28)

Von Nikolas. Keine Rückfragen, Zweifel in `FRAGEN.md`. Nach jedem Punkt abhaken und committen.
Sein Urteil zur ersten Fassung: insgesamt sehr gut. **Ihre Texte bleiben. Aussehen und Charakter auch: nicht neu erfinden, sondern verfeinern.**

## 1. Sie bleibt an einem Ort
Das Herumspringen wirkt nicht gut: In der Einführung steht sie am Handy auf vier Höhen (`platzFinden` in `Auftritt.tsx`), dazu bei jedem Schritt ein Hüpfer (`sch-hopp`).
- [x] Einführung: vom ersten bis zum letzten Schritt genau dieselbe Stelle, links, direkt über der unteren Leiste. Balken, Figur und „Weiter“ bewegen sich keinen Pixel; nur Text, Haltung und heller Ausschnitt wechseln
- [x] Sprechblase wächst nur nach oben, Unterkante und Spitze bleiben fest
- [x] Seite dahinter scrollt nicht. Im letzten Schritt kein heller Ausschnitt, ihr eigener Knopf startet die Lektion
- [x] Ausschnitt gleitet weich vom einen Ziel zum nächsten
- [x] Kurze Sprüche außerhalb der Einführung immer am unteren Rand der Straße wie jetzt („Lektion starten“ bleibt frei), nie verschieben, solange sie da ist
- [x] Straße, Linien und Tabs in ihrem Schritt ganz zu sehen. Kleine Handys (375×667, 360×640) und Querformat: Figur und Blase verkleinern, nicht verschieben
- [x] Test: Position von Figur, Balken und Knopf über alle Schritte, alle Größen, Abweichung null

## 2. Lebendiger
- [x] Haltungen gehen weich ineinander über: Arme, Kopf und Blick bewegen sich in die neue Haltung. Geht es bei einer nicht sauber: kurz und unauffällig überblenden
- [x] Sie schaut und zeigt wirklich dorthin, worum es geht: nach oben zu Straße und Linien, nach unten zu Vokabeln und Profil. Neue Haltung, die nach unten zeigt
- [x] Kleine Eigenheiten in unregelmäßigen Abständen: Scheine auffächern oder nachzählen, Kappe zurechtrücken, Zopf schwingt bei Kopfbewegungen nach, Blick zum Jeepney, mal doppeltes Blinzeln. Immer nur eine Sache, ruhig, nie zappelig, nie zweimal hintereinander dieselbe
- [x] Beim Sprechen passen Mund, Brauen und Hand zu Länge und Stimmung des Satzes. Danach hört sie zu und wartet, statt einzufrieren
- [x] Nur bewegen, solange sie da ist. Bei „weniger Bewegung“ steht sie still

## 3. Mehr Detail, gleicher Stil
- [x] Geldscheine: klein wie Buntstifte. Breiter, längs gefaltet, als Pesos erkennbar, sauber zwischen den Fingern
- [x] Bauchtasche mit Münzen: in der App nie zu sehen (Balken verdeckt sie). Ausschnitt oder Tasche anpassen; Münzen wie Münzen, nicht wie Knollen
- [x] Hals etwas kürzer und schmaler, Übergang zu Schultern und Kragen natürlicher
- [x] Arme: Beim Jubeln wirken die Ärmel angesteckt, bei der Hand in der Hüfte verschwindet die Hand. Schulter, Ellbogen, Hände überall prüfen
- [x] Gesicht: etwas feinere Nase und Lider, wärmere Wangen, leichter Schatten der Kappe. Klar dieselbe Person
- [x] Haare mit einzelnen Strähnen, Stoff mit ein paar echten Falten, kleine Dinge wie Armband, Namensschild oder Stift an der Kappe. Lieber drei gute Details als zehn
- [x] Feiner Rand oder Schatten trennt sie vom Hintergrund, tags und nachts. Sprechblase verdeckt nie Hand oder Scheine
- [x] Der dünne grüne Streifen unter ihr bei kurzen Sprüchen wirkt wie ein Fehler: etwas Verständliches daraus machen, z. B. den Fensterrahmen des Jeepneys
- [x] Zweimal überarbeitet, groß und in echter Handygröße angesehen; danach vergleicht ein unabhängiger Prüfer alt und neu

## 4. Kleine Fehler
- [x] „Von Iloilo City bis Mindanao“ stimmt nicht, zu sehen sind nur sechs Linien bis Nord-Iloilo. Text in beiden Sprachen an die wirklich sichtbaren Linien anpassen, möglichst automatisch
- [x] In Safari bleibt die Uhrleiste hell, während die Einführung den Rest abdunkelt: mit abdunkeln, danach zurückstellen

## 5. Musik: „Morgens am Kai“ weiterentwickeln
Aufbau und besonders der Anfang sind „verdammt gut“, erinnern an die Stimmung von Stardew Valley. Das soll bleiben, aber nichts daraus nachspielen. Auch die Instrumente passen.
- [x] Takte 1 bis 8 behalten Melodie, Akkorde und Ruhe; dort nur Klang und Anschlag ändern
- [x] Ende: Ab Takt 17 (etwa Sekunde 46) kippt es in e-Moll, Marimba wird schwer, Melodie endet tief: melancholisch, fast Schlaflied. Neu schreiben: bleibt in Dur, etwas mehr Schwung, Melodie endet offen und hell, sodass der Anfang wie eine Antwort klingt
- [x] Töne zu kräftig: weicherer Anschlag bei Kalimba, Ukulele und Marimba, weniger Klopfen am Tonanfang, leisere Spitzen, mehr Unterschied zwischen leise und laut. Nicht dumpf, nicht verwaschen. Jetzt springt die Lautstärke bei einem Anschlag um etwa 11 dB in 20 ms: deutlich sanfter, vorher und nachher messen
- [x] Klingt ein bisschen nach chinesischem Tempel (fast reine Pentatonik, glockige Kalimba, viel Hall). Quarte und Septime der Tonleiter öfter in der Melodie, Terzen und Sexten als zweite Stimme, weniger Hall und weniger Glocke auf der Melodie
- [x] Mehr Strand: locker geschlagene Ukulele mit leichtem Off-Beat, warme Akkorde mit Sexte oder großer Septime, weiche Gitarre mit kleinen Slides, sanfter Shaker, federnder Bass. Entspannt, kein Hawaii-Klischee, keine Hotellobby
- [x] Etwa 90 bis 110 Sekunden, mit einem zweiten fröhlichen Teil, damit sich die Schleife nicht abnutzt
- [x] Drei Fassungen auf die Hörseite, ganz oben: A nur weicher und mit neuem Ende, B dazu mit deutlich mehr Strand, C die mutigste Strandfassung. Darunter das Original zum Vergleich und die übrigen Stücke. Gleiche Lautstärke, Umschalten an derselben Stelle ohne Pause
- [x] Noch nicht in die App einbauen. Er entscheidet mit seiner Schwester

## Prüfen und Abschluss
- [x] Schaffnerin: eigene Abläufe, Simulator in Safari und vom Homescreen, kleines Handy, Querformat, Desktop, tags und nachts, Obergrenzen-Test. Startzeit und Last in Ruhe unverändert. Den Rest nur kurz
- [x] Musik: Schleife ohne Knacken, kein Übersteuern, nichts Schrilles
- [x] Lernstand unverändert, Tests stumm. Schaffnerin und Hörseite einzeln veröffentlichen
- [x] `STIL.md`, `STAND.md` und Vorschauseite aktualisieren (alt und neu nebeneinander), Auftrag ins Archiv
- [x] Bericht kurz und ohne Fachsprache, mit Links zu beiden Seiten und dem, womit ich selbst noch nicht zufrieden bin
