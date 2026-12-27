# Auftrag: Nachtrag zur Leistung

Von Nikolas am 2026-12-26 geschickt (Wortlaut, als Checkliste gesetzt). Nach jedem Punkt committen.

Die App läuft auf dem Handy jetzt viel besser und bleibt kühl. Das muss so bleiben. Es fehlt noch:

- [x] **1. Wischen stockt:** Wische ich schnell von Halt zu Halt, bremst die Bewegung kurz nach dem Loslassen für einen Moment und beschleunigt dann wieder. Es wirkt wie eingebaut, nicht wie ein Ruckler. Finde die Ursache: Geschwindigkeit beim Übergang vom Finger zur Animation, Neustart der Kurve beim nächsten Wisch oder Warten auf den nächsten Halt.
  - [x] Ziel: Die Bewegung übernimmt das Tempo des Fingers und wird bis zum Halt nur langsamer, nie wieder schneller. Ein neuer Wisch während der Bewegung schließt nahtlos an. Ein Wisch bleibt genau ein Halt.
  - [x] Miss Position und Tempo je Bild, auch bei fünf schnellen Wischen.
- [x] **2. Stau ansehen:** Beim Antippen hängt die App regelmäßig kurz und flackert. Vorbereiten, bevor man tippt, oder in kleinen Schritten aufbauen, erst zeigen, wenn alles fertig ist.
  - [x] Hin- und Rückweg prüfen, je zehnmal, mit viermal gebremstem Prozessor.
- [x] **3. Wasser steht beim Wischen:** Wasser, Wellen und Boote halten an, solange der Finger liegt (`wischt` in puls.ts). Bleibt der Finger liegen oder bewegt sich kaum, soll alles nach etwa 150 ms weiterlaufen. Während der schnellen Bewegung weiterlaufen lassen, wenn es ohne Hänger geht, sonst dort anhalten. Beim Weiterlaufen kein Sprung.
  - [x] Prüf, welche anderen Animationen am selben Takt hängen, und behandle sie genauso.
- [ ] **4. Anmeldecode:** Der Code aus der Mail enthält Buchstaben, es öffnet sich aber nur die Zahlentastatur (Abgleich.tsx, inputMode numeric). Normale Tastatur, keine Autokorrektur, keine automatische Großschreibung. Leerzeichen beim Einfügen entfernen, das automatische Ausfüllen des Codes behalten.
- [ ] **Prüfen:** nur Wischen, Stau und Anmeldefeld, dazu der Obergrenzen-Test und einmal das Messskript. Last in Ruhe und Speicher dürfen nicht steigen. Lernstand unverändert, Tests stumm.
- [ ] Dann veröffentlichen, Notizen kurz ergänzen, Bericht in wenigen Sätzen.
