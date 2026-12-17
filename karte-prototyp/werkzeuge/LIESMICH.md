# Karten-Werkzeuge

Reihenfolge zum Neuerzeugen der Kartendaten (Python 3, Eingabedateien liegen außerhalb des Repos):

1. `strassen.py` → `strassendaten.ts`, `strassen_linien.json`, `halt_korrektur.json`
2. `fluesse.py` → `fluessdaten.ts`, `fluesse_linien.json`
3. `platzierung.py` → `geodaten.ts`

`platzierung.py` setzt alles in fester Reihenfolge (Küste → Gelände → Flüsse → Straßen mit Brücken und Fähre →
Orte → Vegetation). Jede Ebene trägt sich in eine Sperrmaske ein, die alle späteren Ebenen beachten. Die Maße
stehen in `../regeln.json` und gelten auch für die Prüffunktion (`../pruefung.ts`), die im Entwicklungsmodus
unten links die Zahl der Verstöße zeigt (`kartenPruefung()` in der Konsole listet sie auf).
