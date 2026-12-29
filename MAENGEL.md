# Mängel und Prüfregeln

Nur Offenes und Regeln. Das Protokoll je Station (Qualitätsrunde und Teil 1, beide 2026-12-24) steht in `MAENGEL-ARCHIV.md`; nur bei Bedarf lesen.

## Offen (Stand 2026-12-28)
- Ladebild: Der Fortschritt ist im Standbild nur an der Zahl der hellen Strahlen zu erkennen; blasse Strahlen auf Rot sind eher schwach.
- Ablauf `wischen` kann unter voller Last beim Laden des Teststands scheitern; allein wiederholen, dann ist er grün.
- Wischen in Safari: Bei drei Sprüngen im Halbsekundentakt fehlte im Simulator für ein Bild unten links ein Stück Wiese (29.12., gefilmt). Ob Tests so etwas sehen: nein, nur ein Film im Simulator (Safari malt verspätet, im Aufbau der Seite stimmt alles).
- Die Rauchfahne des Kanlaon reicht an manchen Halten bis vor Sonne oder Mond; einzelne Sterne liegen auf dünnen Wolken.
- Tiefe weiße Wolken vor den Bergen lesen sich aus der Ferne ein wenig wie Schnee.
- Start vom Homescreen (am 28.12. im Simulator rund 20 Starts gefilmt, auf dem echten iPhone nicht geprüft): Was vor dem ersten Bild der Seite liegt, macht iOS allein.
  - **Alte Symbole (vor dem neuen Logo angelegt) haben kein Startbild:** gut 1,5 s ganz weiß, dann springt es auf Petrol. Weg geht das nur, wenn das Symbol neu angelegt wird (Anleitung am Ende von `FRAGEN.md`).
  - Neue Symbole: erst kurz Weiß oder Schwarz (~0,3 s), dann Petrol. Beim echten Kaltstart blendet iOS das Startbild 1–9 Bilder (bis 0,15 s) zu früh aus und zeigt darunter sein eigenes Weiß.
    Vergeblich probiert: Stile nicht aufhalten lassen, erst malen und dann alles andere laden. Nicht noch einmal versuchen.

- Stau: Beim Weiterfahren nach einer Lektion fahren am Handy nur die Fahrzeuge durchs Bild, die nah genug stehen; ganz hinten verschwinden sie ungesehen.
- Stau: Nach einer Woche wirkt er eher wie ein Straßenfest als wütend; das ist gewollt, zwei Prüfer verstanden den Ärger aber vor allem durch Satz, Hupe und Faust.
- Stau: Gegenverkehr zieht hinter wartenden Fahrzeugen vorbei und verdeckt sich kurz mit ihnen; in Standbildern wirkt das wie Gedränge.
- Stau: Am Handy sind Figuren und Schilder klein, Einzelheiten sieht man erst beim Wischen.

- Concepcion: Auf dem Weg nach Sara verblasst die große Insel im Dunst, bevor man von der Nehrung herunter ist.
- Mangrove School: In sehr breiten Fenstern (über 2000 Pixel) sieht man von Escalante und San Carlos aus die äußeren Mangroven auf Wiese mit kleinen Wasserflecken.
- `luecken.mjs` meldet in Ajuy, Concepcion, Escalante und Pilar rund 30 „schwebende“ Palmen, Büsche und Reiher: Fehlalarm, sie stehen auf Dämmen, im Wasser oder auf Fels (nachgesehen am 26.12.).
- San Lorenzo: Die Windräder sind neben dem Kanlaon auf dem Handy eher zart.
- Linie 1, Schule vor City Proper: kleine leere Fläche an der Kaimauer (bestand schon vorher).

- Schiffe: neben dem Jeepney bleiben sie kleiner als in echt (Autos auf STRAIT RUNNER, Container in Lapuz). Größer ginge nur, wenn sie die Straße verdecken.
- Lapuz: Aufbau des Containerschiffs steht bei langem Stau vor zwei, drei wartenden Fahrzeugen; Jeepney und Ortstafel bleiben frei.
- Schiffe: Die Rampe von STRAIT RUNNER und der zweite Rumpf von ILOILO EXPRESS sind nach dem Prüfer nachgebessert, aber nicht noch einmal von einem Unbeteiligten gesehen worden.
- Hafengebäude: Der Jeepney verdeckt im Stand den unteren Teil der Innenräume.

- Schulen, ähnlicher Grundaufbau: Miag-ao und Pavia (Veranda links, Giebel rechts), Science High und Tech School (Block links, Halle rechts), Glockentürme von College und Bell Tower School.
- Tech School: Der Jeepney im Bau ist heller, liest sich aus der Ferne aber weiter eher als Werkstatt. Der Hof davor ist recht leer, solange kein Jeepney davor steht.
- Tagesstätte: Die drei Gebäudeteile hängen gestalterisch wenig zusammen. Riverside School: Der Fluss liegt nur vorn am Ufer, nicht am Haus.
- Wiederkehrende Leute und Dinge an mehreren Schulen: Paar mit Schirm, Eimerträger, Reifenbeete, Radfahrer.
- Kleinigkeiten: College mit angeklebt wirkenden Dachdreiecken am Turm; Farbeimer in Mandurriao kaum zu erkennen.

## Bewusst so gelassen
- Während der Fahrt ziehen Bäume und Laternen des Vordergrunds kurz vor Jeepney und Zebrastreifen vorbei; im Stand ist beides frei.
- Zwischen zwei Stationen stehen je nach Fensterbreite andere Füllhäuser. Füllhäuser mit Wäscheleine können zweimal im breiten Bild stehen.
- Bäume vorn sind kleiner als hinten, sonst verdecken sie die Straße. Wolken können Sonne und Mond streifen.
- Die Dreieckszelte mit Hähnen (Kampfhähne) kommen in mehreren Orten vor, das ist typisch.
- An drei Stellen steht eine Palme genau hinter einem Strommast; einzelne Leitungen hängen vor Fassaden.

## Worauf beim Prüfen achten (häufigste Funde)
- Schwebendes: Füße, Pfosten, Räder, Körbe, Kreuze, Geländer. Wer hinter einer Theke steht, ist eine Halbfigur.
- Flächen, die senkrecht oder als Oval enden (Felder, Wiesen, Plätze, Wolken, Schaumlinien).
- Schrift hinter Wartehäuschen, Masten oder Wimpeln; Tafel auf dem iPhone am Rand abgeschnitten.
- Nachts: Hallen, die als ganze Fläche leuchten; Leute bei Feldarbeit; Licht, das durch Davorstehendes scheint.
- Dasselbe Motiv, derselbe Laden oder dieselbe Figur zweimal im Bild oder zweimal auf einer Linie.
- Fahrzeuge und Tiere vor Ständen, Türen, Zebrastreifen. Zäune, Stege, Wege ohne Ziel.
- Große Dinge an Fassaden (Masken, Schilder, Figuren) brauchen einen sichtbaren Halt: Ständer, Rahmen oder Seil.
- Tore und Bögen stehen über dem Weg, ein Pfosten je Seite, nicht dahinter, und immer gerade von vorn: Quert der Weg das Bild, biegt er unter dem Tor zum Betrachter ab (Pavia), nie das Tor schräg zeichnen. Zebrastreifen führen nie auf ein Gestell.
- Boote ohne Licht in der Nacht. Büsche, die senkrecht übereinander stehen, wirken gestapelt.

- Neue Wahrzeichen: In Sigma verdeckt der Jeepney am Handy einen Teil der Kinder am Brunnen. In Himamaylan fällt der Baum auf der Mauer neben dem Fort noch stark auf.
