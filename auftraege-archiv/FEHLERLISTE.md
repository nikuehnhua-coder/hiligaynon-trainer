# Fehlersuche, eingefrorene Kopie `alt/` (25.12.2026)

Zeilennummern beziehen sich auf `alt/src/`. Bilder liegen in `/private/tmp/claude-501/s/638901764761/scratchpad/fehlersuche/bild/`.
„Bestätigt“ heißt: im Browser herbeigeführt und die Ursache im Quelltext gesehen. Innerhalb der Teile nach Wichtigkeit sortiert.

## A) Eindeutige Fehler

**A1. Prüfseite: „Back“ löscht eine schon gespeicherte Antwort samt getippter Korrektur, ohne Rückfrage.** Bestätigt.
- Wo: `?review`, Handy- und Desktopgröße.
- Nachstellen: Wort öffnen, „Old or rare“, Korrektur tippen, „Save and continue“. Dann „‹ Previous“ bis zu diesem Wort und „Back“. Die Antwort ist aus dem Speicher verschwunden.
- Stelle: `Pruefmodus.tsx`, `abbrechen()` (`onUrteil(p.id, null)`).
- Vorschlag: War das Wort vorher schon beantwortet, stellt „Back“ die alte Antwort wieder her, statt sie zu löschen.
- Bild: `18-mobil-05-zurueck.png`

**A2. Wiederholen, Tastatur: Enter etwas länger gehalten überspringt die Lösung und wertet sofort.** Bestätigt.
- Wo: Desktop, Tippen, voller Lernstand.
- Nachstellen: falsche Antwort tippen, Enter gedrückt halten. Der Zähler springt weiter, die Lösung war nie zu sehen.
- Stelle: `Lernsitzung.tsx:255` (`taste`) prüft `e.repeat` nicht; `useEnter` in `Lektion.tsx:925` tut es.
- Vorschlag: `if (e.repeat) return` an den Anfang.
- Bild: `06-tasten-01-schalter.png` (zeigt nur den Zustand, der Beleg ist der Zähler im Skript `06-tasten.mjs`)

**A3. Wiederholen, Tastatur: Enter auf einem anderen Knopf löst immer den Vorschlag aus.** Bestätigt.
- Wo: Desktop, nach dem Aufdecken.
- Nachstellen: mit Tab auf „Leicht“, ✕ oder „Details & Quellen“ gehen, Enter. Gespeichert wird der Vorschlag (bei „Leicht“ kam „Nochmal“ an), ✕ schließt nicht, Details klappen nicht auf.
- Stelle: `Lernsitzung.tsx:255–275`, Zweig `Enter && vorschlag`.
- Vorschlag: Liegt der Fokus auf BUTTON oder SUMMARY, nichts tun. Gilt auch für die neuen zwei Bewertungsstufen.
- Bild: `06-tasten-02-schalter.png`

**A4. Abbruchfrage: Tasten 1–4 und Esc beantworten die Aufgabe dahinter.** Bestätigt in Lektion und Test.
- Wo: Desktop, Auswahl. In Hör-Modus und Grammatik ist der Aufbau gleich, dort nicht ausprobiert.
- Nachstellen: ✕, dann „1“ oder Esc. Die Aufgabe wird gewertet, die Frage bleibt offen; in der Lektion schließt erst das zweite Esc.
- Stelle: `Lektion.tsx:510` (Tasten der Auswahl) neben `Nachfrage.tsx:21`.
- Vorschlag: Solange eine Nachfrage offen ist, fängt sie alle Tasten ab.
- Bilder: `03-d-auswahl-05-abbrechen-taste1.png`, `03-d-esc-01-esc.png`, `21-test-01-taste-1.png`

**A5. „Weiter mit Enter“ geht nicht, wenn die Antwort mit der Maus gewählt wurde.** Bestätigt.
- Wo: Desktop, Lektion mit Auswahl. Der Hinweis steht trotzdem da.
- Nachstellen: Antwort anklicken, Enter drücken, auch mehrmals.
- Stelle: `Lektion.tsx:930`, `useEnter` bricht bei BUTTON ab, der Fokus liegt noch auf der Antwort.
- Vorschlag: Nach der Antwort den Fokus auf „Weiter“ setzen oder vom Antwortknopf nehmen.
- Bild: `03-d-auswahl-03-nach-klick.png`

**A6. Prüfseite: Meldungen zu den Knöpfen ganz unten erscheinen etwa 2000 Pixel weiter oben.** Bestätigt mit einer falschen Datei.
- Wo: `?review`, Handy und Desktop, „Answers gone? Load your last file“. „Copy as text“ nutzt dieselbe Meldung (nur im Quelltext gesehen).
- Nachstellen: ganz nach unten scrollen, falsche Datei laden. Es scheint nichts zu passieren.
- Stelle: `Pruefmodus.tsx`, `meldung` oben im Regel-Kasten; nur „Send all recordings again“ scrollt hoch.
- Vorschlag: Meldung zusätzlich unten zeigen oder wie dort nach oben scrollen.
- Bild: `19-mobil-09-falsche-datei-unten.png`

**A7. Prüfseite: „Send my answers“ sieht benutzbar aus, ist aber gesperrt, solange es nichts zu senden gibt.** Bestätigt (volle Deckkraft, Handzeiger).
- Stelle: `styles.css:2594`, `.haupt:disabled` nimmt nur den Schatten weg; abgeblendet wird bloß unter `.tippen` (Zeile 941).
- Vorschlag: gesperrte Hauptknöpfe überall abblenden.
- Bild: `18-mobil-01-start.png`

**A8. Vokabeln, Gruppierung „Linie“: leere Überschriften für alle noch nicht erreichten Linien.** Bestätigt.
- Wo: Handy und Desktop, Deutsch und Englisch, leer (Linie 2–6) und voll (Linie 3–6).
- Stelle: `sets.ts:50` liefert Linien ohne Sets mit, `VokabelTab.tsx:188` zeichnet sie.
- Vorschlag: Gruppen ohne Sets weglassen.
- Bilder: `07-iphone-de-leer-01-sets.png`, `07-d-de-voll-04-set.png`

**A9. Einstufungstest: Ziffern 1–4 stehen an den Antworten, die Tasten wirken aber nicht, Esc auch nicht.** Bestätigt.
- Wo: Desktop, Deutsch und Englisch.
- Stelle: `Einstufung.tsx` hat keine Tastenbehandlung.
- Vorschlag: dieselben Tasten wie in der Lektion.
- Bild: `14-d-de-01-frage.png`

**A10. Wörterbuch Englisch: „eat“ zeigt kaon nicht als genauen Treffer.** Bestätigt.
- Wo: Englisch. „eat“ beginnt mit liwat (again, repeatedly); ebenso „buy“ mit buyog (bumblebee). „to eat“ klappt.
- Stelle: `Woerterbuch.tsx:72`, `genau()` vergleicht mit „to eat“.
- Vorschlag: führendes „to “ beim Vergleich weglassen.
- Bild: `10-en-suche-01-eat.png`

**A11. Stau-Karte im Englischen: Wortart steht auf Deutsch („grabe Adjektiv“, „Ausdruck“).** Bestätigt.
- Nachstellen: Englisch, drei Wochen Pause, Fahrzeug antippen, „in the dictionary“.
- Stelle: `strasse/stau/Karte.tsx`, `.st-eintrag` zeigt `wort.wortart` unübersetzt. Die Quellenangabe enthält ebenfalls deutsche Wörter („Anhang“, „Abschnitt“).
- Vorschlag: `wortartName()` verwenden wie im Wörterbuch.
- Bilder: `17-iphone-en-04-karte3.png`, `17-iphone-en-05-karte4.png`

**A12. Sicherung laden: Kommen nur Lektionen oder Punkte dazu, heißt es „dein Stand hier war schon aktuell“.** Bestätigt. Geladen wird richtig, nur die Meldung stimmt nicht.
- Nachstellen: Sicherung laden, dann dieselbe mit einer zusätzlichen Lektion. Punkte, Serie und Stempel steigen trotz der Meldung.
- Stelle: `Sicherung.tsx:25`, zählt nur Karten.
- Vorschlag: neue Lektionen mitzählen.
- Bild: `23-01-meldung.png`

**A13. Hör-Modus: ✕ nach falscher erster Antwort beendet ohne Rückfrage.** Bestätigt mit Testtönen, Deutsch Handy und Englisch Desktop.
- Stelle: `HoerModus.tsx`, Bedingung `schlange.length < gesamt`; Falsches wird hinten angehängt, die Länge bleibt gleich.
- Vorschlag: stattdessen merken, ob schon etwas beantwortet wurde.
- Bild: `24-d-en-05-abbruch.png` (Ergebnis: man ist sofort zurück im Tab)

**A14. Halt-Blatt und Stau-Karte schließen nicht mit Esc.** Bestätigt, Desktop.
- Das Halt-Blatt hat außerdem kein ✕ und keine Dialog-Kennzeichnung, der Fokus geht nicht hinein; nur ein Klick daneben schließt es.
- Stelle: `Pfad.tsx:588` und `:686`, `strasse/stau/Karte.tsx`.
- Vorschlag: gemeinsame Esc-Behandlung für alle Blätter.
- Bilder: `02-d-de-leer-02-blatt.png`, `16-d-de-03-karte1.png`

## B) Unklare Texte, Abgeschnittenes, zu kleine Knöpfe

**B1. Lückensatz nach „Weiß ich nicht“: Die richtige Lösung steht rot in der Lücke wie ein Fehler.** Lektion, Handy und Desktop, beide Sprachen. In der Grammatik ist sie grün. `Satzaufgaben.tsx:105`. Vorschlag: nach dem Aufgeben grün zeigen. Bild: `04-i-de-auswahl-11-luecke-4-aufgeben.png`

**B2. Grammatik: Der Erklärtext klebt ohne Abstand am ersten Beispielkasten.** Handy und Desktop, Halt und Heft. `.aufgabe p` (`styles.css:1763`) überschreibt den Abstand von `.g-text` (3394), gemessen 0 px. Vorschlag: `.g-karte .g-text` schreiben. Bild: `12-iphone-de-03-karte1.png`

**B3. „Lektion abbrechen?“ mit dem Knopf „Abbrechen“ ist doppeldeutig** (die Lektion oder die Frage?). `Lektion.tsx:256`, `SetTest.tsx:150`, `Grammatik.tsx:169`. Vorschlag: „Lektion verlassen“, „Test verlassen“. Der Hör-Modus sagt schon „Beenden“. Bild: `12-iphone-de-05-abbruch.png`

**B4. Neues Set, „Lernen · 8 neu“: Statt der Wörter kommt erst „Salamat! In diesem Set ist heute nichts mehr dran.“ mit vollem Balken und 0/0.** Erst der Knopf darunter startet. Leerer Lernstand, Handy. `Lernsitzung.tsx:369`. Vorschlag: bei nur neuen Wörtern gleich beginnen. Bild: `09-neu-01-lernen-leer.png`

**B5. Einstellung zum Stau verspricht zu viel:** „Eine Lektion löst ihn auf“, nach einer Lektion steht aber „Der Rest vom Stau wartet noch“. `Profil.tsx:143`. Vorschlag: „Jede Lektion löst ein Stück auf.“ Bild: `11-iphone-de-voll-06-einst.png`

**B6. Englisch: Der Tab heißt „Words“, die Seite „Vocabulary“, das Profil verweist auf „the Vocabulary tab“.** `App.tsx:119`, `VokabelTab.tsx:101`, `Profil.tsx:226`. Vorschlag: überall dasselbe Wort. Bild: `11-iphone-en-voll-01-profil.png`

**B7. Englische Bedeutungen lesen sich holprig:** „of people, old“, „of clothes, to wash“; „bulig“ zeigt zuerst „bunch of banana fruits …“, im Deutschen „helfen; Hilfe“. 71 Bedeutungen sind länger als 40 Zeichen. `sprache.ts` (`kurzEn`) und Daten. Vorschlag: Liste der Fälle durchsehen, Kennungen nicht ändern. Bild: `10-en-suche-01-eat.png`

**B8. Wortart passt nicht zur Übersetzung:** hulat „warten · Substantiv“, lakat „gehen; Reise · Substantiv“ und weitere. Kommt vermutlich aus der Quelle, deshalb nicht einfach ändern. Vorschlag: Wortart weglassen, wenn sie der Übersetzung widerspricht.

**B9. Deutsche Reste im englischen Wörterbuch:** „Affixes: -ng (Bindeglied)“ bei 2 Wörtern. Die Notizen darunter sind als „Research notes (German)“ gekennzeichnet, das ist Absicht. `Woerterbuch.tsx:217`, `Lernsitzung.tsx:732`. Bild: `09-wb-iphone-en-05-eintrag.png`

**B10. Profil ohne Lernstand:** „0 von deinen 0 Wörtern haben Ton“. `Profil.tsx:222`. Vorschlag: Karte erst ab dem ersten gelernten Wort zeigen. Bild: `11-iphone-de-leer-01-profil.png`

**B11. Einstufungstest, Ergebnis:** Der Strich „–“ bei nicht mehr abgefragten Halten wird nicht erklärt, und nirgends steht, warum der Test endet. `Einstufung.tsx`. Vorschlag: „nicht geprüft“. Bild: `14-iphone-de-03-ergebnis.png`

**B12. Kleine Tippflächen am Handy (gemessen):** „‹ Profil“ 48×34, Tagesziel-Auswahl 79×23, Abgleich-Zeile 316×38, Grammatik-Bausteine 39 hoch; Prüfseite „‹ Back“ 47×34. Die anderen kleinen Knöpfe haben eine unsichtbare 44er-Fläche.

**B13. Prüfseite, „My recordings“:** „Delete“ direkt neben „Listen“ löscht eine Aufnahme sofort und endgültig, nur „Delete all“ fragt nach. `Einsprechen.tsx`, `MeineAufnahmen`. Bild: `19-mobil-07-meine.png`

**B14. Prüfseite:** Punkt 1 spricht von „the button below“, am Anfang ist der Knopf aber erst ganz unten auf der langen Seite. Außerdem „Line 1“ beim Aufnehmen, sonst „Level 1“. Bilder: `18-mobil-01-start.png`, `19-mobil-01-reihe.png`

**B15. Tastenhinweis „1–4 wählen“ auch bei drei Antworten** (Grammatik, Desktop). `Grammatik.tsx`. Bild: `12-d-en-13-wahl.png`

## C) Größeres und Geschmacksfragen

- **C1. Englisches Gerät bekommt eine deutsche App**, ohne Sprachfrage; umstellen geht nur über Profil, Zahnrad. Bild: `01-start-iphone-en-06-t.png`
- **C2. Schwerste Wörter im Wochenrückblick (unsicher, nur im Quelltext gesehen):** `woche.ts:46` zählt auch „Schwer“ als „falsch“, die Prozentzahl in Zeile 51 dagegen als richtig. Erledigt sich vielleicht mit den zwei Bewertungsstufen, dort bitte mitprüfen.
- **C3. Notizen am Wort zeigen Arbeitsnotizen** („Bei Motus (1971): …“, „… eingesprochen (17.12.2026): Form und Gebrauch bestätigt“), im Wiederholen sogar offen. Bild: `09-neu-03-neues-wort-antwort.png`
- **C4. Neue Wörter aus einem Set werden sofort abgefragt**, in der Lektion erst vorgestellt. Bild: `09-neu-02-neues-wort.png`
- **C5. Deutsches Wörterbuch findet auch englische Bedeutungen**, sortiert sie aber nicht nach vorn („water“: bunlaw vor tubig).
- **C6. Wörterbuch vergisst die Suche beim Tabwechsel.**
- **C7. Ende der 5 Minuten:** Der Satz über Richtungen und wartende Karten ist lang. Bild: `15-iphone-de-09-ende.png`
- **C8. Hör-Modus, Ergebnis:** Die Fehlerliste scrollt in einem kleinen Kasten, obwohl darunter Platz ist. Bild: `24-iphone-de-08-ende.png`
- **C9. Prüfseite, Dateiname:** Datum in Weltzeit, Uhrzeit örtlich; in Iloilo steht zwischen 0 und 8 Uhr das Datum vom Vortag. `Pruefmodus.tsx:139`
- **C10. Kleinkram:** gelber Punkt im Balken bei 0, Konfetti über dem Text, „Guten Abend; Gute Nacht“ mit Semikolon, Einstufungslink am Desktop nur 23 px hoch.

## Abdeckung

| Bereich | geprüft | nicht geprüft |
|---|---|---|
| Erster Start, Intro | Handy (deutsches und englisches Gerät), Desktop deutsch | Desktop mit englischem Gerät |
| Lernen-Tab | Handy und Desktop, Deutsch leer und voll, Englisch voll | Englisch leer nur nebenbei; alle Halte einzeln |
| Lektion | Auswahl und Tippen bis zum Ende (Handy Deutsch), Tippen (Desktop Deutsch), Auswahl (Handy Englisch) | Tippen am Desktop auf Englisch nicht bis zum Ende |
| Grammatik-Halt | Handy Deutsch, Desktop Englisch, bis zum Ende | nur der erste von 21 |
| Einstufungstest | Handy Deutsch, Desktop Deutsch und Englisch | nur Linie 1 |
| Wiederholen, 5 Minuten, Verwechslungen | beide Größen, beide Sprachen (nicht jede Kombination), Zurück und Neuladen mittendrin | ganzer Stapel „Fällig heute“ bis zum letzten Wort |
| Vokabeln, Karteikarten, Test, Zuordnen | Handy Deutsch leer und voll, Handy Englisch voll, Desktop Deutsch voll, Desktop Englisch leer | |
| Hör-Modus | Testbau mit künstlichen Tönen: Handy Deutsch, Desktop Englisch, auch ohne ladbaren Ton | echte Aufnahmen (keine vorhanden), Klang selbst |
| Stau | Kamerafahrt, „Stau ansehen“, Karten: Handy Englisch, Desktop Deutsch | |
| Wörterbuch | Handy Deutsch und Englisch, Desktop Deutsch; Englisch am Desktop nur eine Suche | Filter gibt es keine |
| Profil, Einstellungen | Handy Deutsch leer, voll und nach drei Wochen Pause, Handy Englisch voll, Desktop beide; Schalter, Sichern, Laden, kaputte Datei, Link | Anmelden und Abgleich (verboten); „Kamerafahrt“ und „Derbe Sprüche“ nicht umgelegt, weil gesperrt, solange der Stau aus ist |
| Prüfseite, Einsprechen | Handy- und Desktopgröße mit künstlichem Mikrofon, nur Chromium | Safari, echtes Mikrofon, Teilen-Menü |
| Offline | Chromium in beiden Größen: neu laden, wiederholen, Lektion, alle Tabs, Prüfseite | Safari und Homescreen-App |

Handy heißt WebKit mit 390×844, außer bei Prüfseite und Offline (Chromium). Kein echtes iPhone, kein Simulator. Kontrast nur nach Augenmaß.
Abstürze oder echte Konsolenfehler gab es keine; `net::ERR_FAILED` stammt vom absichtlich gesperrten Abgleich.
