# Hiligaynon-Trainer

Persönliche Lern-App für Hiligaynon (Ilonggo). Regeln: `CLAUDE.md`, Aufbau: `AUFBAU.md`, Stand: `STAND.md`.

## Starten

```bash
npm install   # nur beim ersten Mal
npm run dev   # dann http://localhost:5173 öffnen
```

## Wörter hinzufügen

Alle `.json`-Dateien in `data/` werden automatisch geladen. Neue Wörter einfach in eine
bestehende Datei eintragen oder eine neue Datei anlegen. Prüfen mit:

```bash
npm run check-data
```

Die Dateien werden nach Namen sortiert geladen (`stufe1-1-…` vor `stufe1-2-…`); in dieser
Reihenfolge kommen neue Wörter beim Lernen dran.

## Quellen und Lizenz der Daten

Die Vokabeln stammen aus Motus, *Hiligaynon Dictionary* (1971, CC BY-NC-SA 4.0) und Wiktionary
(CC BY-SA 4.0). Details siehe [`data/QUELLEN.md`](data/QUELLEN.md). Die Daten in `data/` stehen
unter CC BY-NC-SA 4.0 (nicht kommerziell).
