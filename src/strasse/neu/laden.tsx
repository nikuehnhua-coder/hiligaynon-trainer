// Ladebildschirm der Szene. Eigene Datei, weil er schon zu sehen ist, bevor die Bilder geladen sind.

/** Liegt beim Start über der Szene, bis die sichtbaren Abschnitte gezeichnet sind */
export const Laden = ({ weg = false }: { weg?: boolean }) => (
  <div className={`neu-laden ${weg ? 'weg' : ''}`} aria-hidden="true">
    <svg viewBox="0 0 120 66">
      <g className="wippt">
        <path d="M10 46V22q0 -8 8 -8h62q6 0 9 5l7 11h12q5 0 5 5v11z" fill="#1b7a7f" />
        <path d="M10 46V22q0 -8 8 -8h5q-6 2 -6 10v22z" fill="#0f5257" />
        <path d="M10 38h103v4H10z" fill="#dfae3d" />
        <path d="M10 42h103v2H10z" fill="#9b2f3a" />
        <path d="M22 20h13v10H22zM39 20h13v10H39zM56 20h13v10H56zM73 20h7q3 0 5 3l4 7H73z" fill="#d6efe6" />
        <path d="M16 10h68v4H16z" fill="#0f5257" />
        <circle cx="110" cy="35" r="2.6" fill="#f6ecca" />
      </g>
      {[32, 92].map((x) => <g key={x}><circle cx={x} cy="48" r="8.6" fill="#20393b" /><circle cx={x} cy="48" r="3.6" fill="#d9ddd2" /></g>)}
      <path className="strich" d="M-14 60H134" stroke="#0f5257" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="22 14" fill="none" />
    </svg>
  </div>
)
