// Kopf jeder Übersetzungsaufgabe: oben klar der Auftrag, darunter groß der Satz in der Ausgangssprache.
export function Vorgabe({ auftrag, satz }: { auftrag: string; satz: string }) {
  return (
    <div className="vorgabe">
      <p className="vorgabe-auftrag">{auftrag}</p>
      <p className="vorgabe-satz">{satz}</p>
    </div>
  )
}
