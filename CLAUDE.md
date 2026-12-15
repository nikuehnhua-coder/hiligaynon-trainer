# Projekt: Hiligaynon-Vokabeltrainer

## Worum es geht
Eine persönliche Lern-App für Hiligaynon (Ilonggo), die ich (Nikolas) über die nächsten Monate nutzen will. Ich habe ein Jahr in Iloilo gelebt und möchte die Sprache wieder auffrischen und ausbauen. Ziel: das Hiligaynon lernen, das heute im Alltag in Iloilo/Bacolod wirklich gesprochen wird, nicht die Sprache aus alten Wörterbüchern.

Nebenbei will ich ausprobieren, wie ein Projekt mit Claude Code abläuft. Ich muss den Code dahinter nicht verstehen.

## Arbeitsweise
- Technische Entscheidungen (Architektur, Libraries, Struktur, Fehlerbehebung) triffst du komplett selbst. Frag mich nur, wenn es ohne meine Antwort wirklich nicht weitergeht (z. B. ein Account, ein Passwort, eine Datei, die nur ich habe).
- Frag mich bei inhaltlichen Fragen und Vorlieben: welche Wörter rein sollen, Stufen und Themen, wie sich das Lernen und Testen anfühlen soll, Aussehen der App.
- Keine technischen Erklärungen, außer ich frage danach. Am Ende einer Aufgabe reicht eine kurze Zusammenfassung, was jetzt funktioniert und wie ich es ausprobiere.
- Nach jedem funktionierenden Zwischenstand einen Git-Commit machen.

## Technik (so geplant, dass es lange hält)
- Vite + React + TypeScript
- PWA: auf dem iPhone-Homescreen installierbar, funktioniert offline
- Lernfortschritt lokal im Browser in IndexedDB (über Dexie.js)
- Wiederholungs-Algorithmus: FSRS (Library `ts-fsrs`), nicht selbst erfinden
- Hosting: GitHub Pages (kostenlos)
- Export/Import des Lernfortschritts als JSON-Datei (Backup, Gerätewechsel)
- Vokabeldaten getrennt vom Code in `data/` (JSON). Neue Wörter hinzufügen darf nie Codeänderungen erfordern.

## Datenmodell (pro Eintrag)
```
id, hil (Hiligaynon), en, de, wortart, wurzel, affixe,
beispiel_hil, beispiel_en,
thema (z. B. Essen, Markt, Familie, Zahlen, Gefühle, Wege, Zeit),
stufe (1–5),
nutzung: "alltag" | "formell" | "veraltet" | "ersetzt",
stattdessen (falls "ersetzt": was Leute tatsächlich sagen, z. B. englisches Lehnwort),
quellen [], vertrauen: "hoch" | "mittel" | "niedrig",
muttersprachler_geprueft: true/false, audio (Dateipfad, optional), notizen
```

## Stufen
1. Überleben (~150): Begrüßung, Zahlen, Essen bestellen, Markt, Wege
2. Alltag (~350): Familie, Zeit, Wetter, Gefühle, häufige Verben mit Affixen
3. Gespräche (~500+): Smalltalk, Arbeit, Pläne, Meinungen
4.–5. Fortgeschritten: seltener, aber noch lebendiger Wortschatz

## Wichtigste Regel: Datenqualität
Hiligaynon hat wenig Trainingsdaten. Dein eigenes Wissen darüber ist unzuverlässig (Verwechslungsgefahr mit Cebuano und Tagalog).
- Erfinde keine Wörter, Übersetzungen oder Beispielsätze aus dem Gedächtnis, ohne sie mit `vertrauen: "niedrig"` zu markieren.
- Hauptquellen: Motus, *Hiligaynon Dictionary* (1971, Open Access) und Wiktionary. Kaufmann (1934) nur zum Gegenprüfen, niemals bohol.ph automatisch abgrasen.
- Viele Wörter aus Wörterbüchern von 1934/1971 sind heute "deep" bzw. veraltet; im Alltag wird oft Englisch (oder Spanisch) mit Hiligaynon-Affixen benutzt (z. B. "mag-text", "ga-commute"). Das muss im Feld `nutzung`/`stattdessen` stehen.
- Bevorzuge, was in modernen Texten vorkommt (Nachrichten, Social Media, Wiktionary ohne "archaic"-Markierung). Unsichere Fälle markieren, nicht entscheiden.
- Die endgültige Prüfung macht ein Muttersprachler über den Review-Modus der App (siehe unten).

## Funktionen (Ziel-Umfang)
- Lernmodus mit FSRS: Karte zeigen → aufdecken → bewerten (nochmal/schwer/gut/leicht), beide Richtungen
- Filter nach Stufe und Thema; Einstellung "nur Alltagswörter" (blendet veraltete aus)
- Testmodus: Multiple Choice, Eintippen (tolerant bei Akzenten), Hören (sobald Audio existiert), Einstufungstest pro Stufe mit Ergebnis
- Statistik: gelernte Wörter, Streak, Vorhersage fälliger Karten
- Eigene Wörter in der App hinzufügen (z. B. etwas, das ich unterwegs gehört habe)
- Review-Modus für Muttersprachler: über einen Link öffnen, Wort für Wort ✓ / ✗ / "wir sagen eher: ___" / Audio aufnehmen; Ergebnis als Datei exportieren, die ich wieder importiere
- Affix-Übersicht (mag-, nag-, ga-, ma-, -on, -an, i- …) mit Beispielen
- Audio-Wiedergabe, sobald Aufnahmen vorhanden sind (Browser-TTS gibt es für Hiligaynon nicht)
