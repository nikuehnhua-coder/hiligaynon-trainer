// Aufgehende Sonne nach der philippinischen Flagge: die oberen fünf der acht Strahlen,
// jeder aus drei Streifen. Maße aus der Flaggenvorlage (Scheibe r = 9, Strahlen bis 19).
const STRAHL = [
  [
    [0, 0],
    [-3.164, -15.909],
    [-2.219, -16.855],
  ],
  [
    [0, 0],
    [-1.169, -17.831],
    [0, -19],
    [1.169, -17.831],
  ],
  [
    [0, 0],
    [2.219, -16.855],
    [3.164, -15.909],
  ],
]

const PFAD = [-90, -45, 0, 45, 90]
  .flatMap((grad) => {
    const a = (grad * Math.PI) / 180
    const c = Math.cos(a)
    const s = Math.sin(a)
    return STRAHL.map(
      (poly) =>
        'M' +
        poly.map(([x, y]) => `${(x * c - y * s).toFixed(2)} ${(x * s + y * c).toFixed(2)}`).join(' L') +
        ' Z',
    )
  })
  .join(' ')

export default function Sonne({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-20 -20 40 20" aria-hidden="true">
      <path d={PFAD} fill="currentColor" />
      <circle r="9" fill="currentColor" />
    </svg>
  )
}
