# Quellen und Lizenzen der Vokabeldaten

Jeder Eintrag nennt im Feld `quellen` genau, woher er stammt.

## Motus, *Hiligaynon Dictionary* (1971)

Cecile L. Motus: *Hiligaynon Dictionary*. PALI Language Texts: Philippines.
University of Hawaiʻi Press, Honolulu 1971. Open-Access-Ausgabe (Humanities Open Book Program),
lizenziert unter [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
<https://scholarspace.manoa.hawaii.edu/handle/10125/62877>

Übernommen wurden englische Bedeutungen, Affixangaben, Betonung und Beispielsätze
(in der Schreibweise von 1971, z. B. *u* statt *o*, Akzente für die Betonung).

## Motus, *Hiligaynon Lessons* (1971) – Grammatik und Redewendungen

Cecile L. Motus: *Hiligaynon Lessons*. PALI Language Texts: Philippines.
University of Hawaiʻi Press, Honolulu 1971. Open-Access-Ausgabe (Humanities Open Book Program),
lizenziert unter [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).

Grundlage der Grammatik-Halte in `data/grammatik/`: Reihenfolge, Erklärungen und alle Beispiel- und
Übungssätze stammen aus diesem Lehrbuch (Schreibweise modernisiert, z. B. *aku → ako*, *sya → siya*,
*manga → mga*). Die Erklärungstexte sind eigene, gekürzte Zusammenfassungen.

Die Redewendungen in `stufe3-3-redewendungen.json` stammen aus dem Anhang „Useful Expressions“ des
Lehrbuchs, ebenfalls in heutiger Schreibweise (Original jeweils in `notizen`). Da nur eine Quelle sie
belegt, stehen sie auf `vertrauen: "mittel"`.

`stufe2-4-zusatzlisten.json` und `stufe3-4-zusatzlisten.json` enthalten Wörter aus den Zusatz-Vokabellisten
des Lehrbuchs (Gemüse, Küche, Körper, Tiere …). `vertrauen: "hoch"` nur, wenn Wiktionary sie bestätigt;
sonst `"mittel"` (Lehrbuch und Wörterbuch stammen von derselben Autorin).

## Sätze (`data/saetze/`)

Jeder Satz nennt seine Herkunft in `quelle`. Sätze aus dem Wörterbuch oder den *Lessons* sind in heutige Schreibweise
übertragen (`vertrauen: "mittel"`). Selbst gebaute Sätze folgen einfachen Mustern des Lehrbuchs mit getauschten Wörtern
und stehen immer auf `"niedrig"`.

## Neue Wörter der Stufe 5 (`stufe5-1-*.json`, `stufe4-9-musik.json`)

585 Einträge aus dem *Hiligaynon Dictionary*, meist nur dort belegt und deshalb `"niedrig"`. `"hoch"` nur, wenn Wiktionary
das Wort bestätigt. Weicht die Schreibweise von Motus ab, steht das in `notizen`.

## Wiktionary

English Wiktionary, Hiligaynon-Einträge, abgerufen am 15.12.2026.
Lizenz: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Was die Schaffnerin über Orte sagt (`src/schaffnerin/texte.ts`)

Nachgesehen am 28.12.2026. Nur Aussagen, die mehrere Quellen stützen; umstrittene Titel („Alaska of the Philippines“) lässt sie weg.

| Aussage | Beleg |
|---|---|
| Kirche von Miag-ao ist Welterbe | [Wikipedia](https://en.wikipedia.org/wiki/Miagao_Church), eingetragen 1993 |
| Guimaras ist berühmt für süße Mangos | [IPOPHL](https://ipophil.gov.ph/?p=14847), erste geschützte Herkunftsangabe des Landes (2023) |
| Mehr als die Hälfte des Zuckers kommt aus Negros Occidental | [Landwirtschaftsministerium](https://saad.da.gov.ph/phase-2/negros-occidental/) (über 60 %), [Wikipedia](https://en.wikipedia.org/wiki/Negros_Occidental) |
| Roxas City ist bekannt für Fisch und Muscheln | [Roxas City](https://roxascity.gov.ph/roxas-city/), [Manila Bulletin](https://mb.com.ph/2024/10/29/fun-facts-about-capiz) |
| Fischerei in Estancia und Carles | [Estancia](https://en.wikipedia.org/wiki/Estancia,_Iloilo), [Carles](https://www.Wikipedia.org/wiki/Carles,_Iloilo) |
| Viele Familien in Soccsksargen stammen aus Iloilo | [MindaNews](https://mindanews.com/top-stories/2014/10/koronadal-forges-sisterhood-with-iloilo/) (Koronadal: rund 60 % aus den Western Visayas) |

## Lizenz dieser Daten

Die Dateien in `data/` sind aus den oben genannten Quellen abgeleitet. Deutsche Übersetzungen,
Themen und Notizen sind eigene Ergänzungen. Die Daten werden nicht kommerziell und unter
denselben Bedingungen (CC BY-NC-SA 4.0) weitergegeben.

## Wichtig

Beide Wörterbücher sagen nichts darüber aus, ob ein Wort **heute** in Iloilo/Bacolod im Alltag
benutzt wird. `muttersprachler_geprueft: false` heißt: noch nicht von einem Muttersprachler bestätigt.
