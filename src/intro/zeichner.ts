// Zeichnet das Intro auf der Grafikkarte: Die acht Strahlenbündel der Sonne kommen riesig vom Bildrand, ziehen in einer Spirale in die Tiefe
// und legen sich eines nach dem anderen weich an die Scheibe, die dort entsteht. Dabei wird aus der Nacht ein Morgenrot. Danach zeigt dieselbe
// Sonne, wie weit die App geladen ist, und wandert an ihren Platz am Himmel der Szene. Jede Klinge ist von Anfang an genau der Strahl, der
// später an der Sonne sitzt (sonnenform.ts), unterwegs nur größer, gedreht und als ein gleichmäßiger Bogen gebogen.
// In der Bewegung laufen die Farben fließend, am Platz ist alles flach und kantig: vier Tonstufen, harte Grenzen. Läuft in einem eigenen Arbeiter (arbeiter.ts). Längen in Scheibenradien, y nach unten.
import type { Landeplatz } from './buehne.ts'
import { GOLD_L, GOLD_S, HELL, type Klinge, LICHT, MASS, SICHEL, TOENE, tonstufe } from './sonnenform.ts'

export const NACHT = '#0b3f45'
export const ABEND = '#7b2632'
/** Der allererste Augenblick: heller Morgendunst, fast genau das Weiß, das iOS zwischen Startbild und erstem Bild zeigt. Dieselbe Farbe in index.html,
 *  scripts/icons.mjs (Startbilder) und vite.config.ts */
export const DUNST = '#fdfcf9'
export const DUNST_MS = 360
/** Flache Ringe um die fertige Sonne, von außen nach innen: Farbe, Radius */
export const RINGE: [string, number][] = [
  [ABEND, 0], // füllt das ganze Bild; ring[0] ist die Deckkraft der beiden anderen
  ['#9a3a3a', 4.3],
  ['#bb4f3e', 3.15],
]
/** Ablauf in Sekunden. Ein Bündel fliegt `flug` lang, das erste kommt bei `rast` an, die anderen je `abstand` später. Das Morgenrot läuft von
 *  `morgen` an `rot` lang. Ab `ende` darf der Übergang beginnen, er dauert `uebergang` */
export const ZEIT = { flug: 2.05, rast: 1.62, abstand: 0.1, morgen: 0.8, rot: 2.1, name: 2.4, steht: 3.1, ende: 3.5, uebergang: 0.85 }

/** Farben des Sonnenaufgangs vom Nachthimmel bis zum fertigen Rot, gleichmäßig verteilt */
const MORGEN = [NACHT, '#33434f', '#65464b', '#94473c', '#8d383a', ABEND]
/** Wie weit der Morgen im Abstand `lr` von der Sonne ist (0–1): Er wandert von ihr nach außen und braucht an jeder Stelle gut eine Sekunde */
const [SAUM, FERN] = [2.4, 8.5]
const WEG = 0.62
export const morgenAn = (t: number, lr: number) => klemm(((t - ZEIT.morgen) / ZEIT.rot) * (1 + SAUM * WEG) - (lr / FERN) * SAUM * WEG)
/** So viele Bilder des Morgenrots gibt es für ebenen.ts */
export const GRAD_ZAHL = 14
/** Morgenrot über der Nacht: Farbe und Deckkraft (0–255), wie im Fragment-Programm unten */
export function morgenWerte(t: number, lr: number): [number, number, number, number] {
  const m = morgenAn(t, lr)
  const x = m * m * (3 - 2 * m) * (MORGEN.length - 1.0001)
  const i = Math.floor(x)
  const [a, b] = [rgb(MORGEN[i]), rgb(MORGEN[Math.min(i + 1, MORGEN.length - 1)])]
  const [r, g, bl] = a.map((v, k) => Math.round((v + (b[k] - v) * (x - i)) * 255))
  return [r, g, bl, Math.round(weich(0, 0.25, m) * 255)]
}
/** Himmelsfarbe des Intros im Abstand `lr` (Scheibenradien) zur Zeit t: für die Leiste hinter der Uhr, die der Browser färbt */
export function morgenFarbe(t: number, lr: number) {
  const x = weich(0, 1, morgenAn(t, lr)) * (MORGEN.length - 1)
  const i = Math.min(MORGEN.length - 2, Math.floor(x))
  const [a, b] = [rgb(MORGEN[i]), rgb(MORGEN[i + 1])]
  return `rgb(${a.map((v, k) => Math.round((v + (b[k] - v) * (x - i)) * 255)).join(',')})`
}

/** Mitte und Scheibenradius in Bildpunkten; `name`: Oberkante des Namens. Am Handy steht er unter den Ringen, quer ist die Sonne dafür kleiner.
 *  Auf großen Schirmen reichen die Ringe fast bis zum Rand, dort steht er dicht unter der Sonne */
export function lage(b: number, h: number) {
  const quer = b > h && h < 500
  const r = Math.min(b * 0.36, h * (quer ? 0.2 : 0.28), 270) / MASS.mitte.bis
  const y = h * (quer ? 0.39 : h > b ? 0.43 : 0.41)
  const ringe = y + RINGE[1][1] * r
  const name = quer || b < 600 ? ringe + Math.min(24, h * 0.026) : y + r * MASS.mitte.bis + Math.min(52, Math.max(18, h * 0.05))
  return { x: b / 2, y, r, name }
}

export const klemm = (x: number) => Math.min(1, Math.max(0, x))
export const weich = (a: number, b: number, x: number) => {
  const t = klemm((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
function rgb(h: string) {
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number]
}
const v3 = (h: string) => `vec3(${rgb(h).map((n) => n.toFixed(4)).join(',')})`
const f = (n: number) => n.toFixed(5)

/* ---------------- Klingen ---------------- */
interface Strahl { buendel: number; winkel: number; teil: Klinge }
const STRAHLEN: Strahl[] = Array.from({ length: 8 }, (_, k) =>
  ([[-1, MASS.seite], [1, MASS.seite], [0, MASS.mitte]] as const).map(([s, teil]) => ({ buendel: k, winkel: ((k * 45 + s * teil.grad) * Math.PI) / 180, teil })),
).flat()
/** Wann das Bündel sitzt. Gegen den Uhrzeigersinn: Wer ankommt, dreht sich über die noch leeren Plätze herein */
export const RASTET = Array.from({ length: 8 }, (_, k) => ZEIT.rast + ((8 - k) % 8) * ZEIT.abstand)
/** Querschnitte einer Klinge, einer davon genau an der dicksten Stelle */
const [VORN, SPITZE] = [20, 8]
const STUFEN = VORN + SPITZE
const schnitte = (knick: number) => Array.from({ length: STUFEN + 1 }, (_, i) => (i <= VORN ? (knick * i) / VORN : knick + ((1 - knick) * (i - VORN)) / SPITZE))
const WERTE = 6 // x, y, r, g, b, vor
const PUNKTE = STRAHLEN.length * STUFEN * (6 + 6 + 6)
const TON = TOENE.map(rgb)
const [HELLER, RUECKEN] = [rgb(HELL), rgb('#8a4a2a')]
/** Farbe zwischen den vier Tonstufen, für die Bewegung */
const tonFliessend = (wert: number) => {
  const x = klemm((wert - 0.125) / 0.75) * 3
  const i = Math.min(2, Math.floor(x))
  return TON[i].map((v, k) => v + (TON[i + 1][k] - v) * (x - i))
}

/** Bahn eines Bündels, `u` = Rest des Weges (1 vorn an der Kamera, 0 am Platz). Alles läuft mit Tempo null aus. Die Drehung ist früher fertig als
 *  die Größe: Auf dem letzten Stück kommt es gerade herein und streift seine Nachbarn nicht. */
export const bahn = (u: number) => ({
  groesse: Math.exp(2.2 * u * u),
  dreh: 3.1 * Math.pow(u, 4.8),
  bogen: 2.3 * Math.pow(u, 2.6), // so viel krümmt sich ein Strahl insgesamt, überall gleich stark
  laenge: 1 + 1.1 * Math.pow(u, 2.2), // vorn gestreckt, damit die Bündel als schlanke Klingen durchs Bild ziehen
})

/** Schreibt alle Klingen zum Zeitpunkt t in `ziel`; gibt die Zahl der Eckpunkte zurück. `glanz(k)`: 0 dunkel … 1 normal … 2 kurz aufleuchten */
function klingen(ziel: Float32Array, t: number, rein: number, glanz: (k: number) => number, dunkel: readonly number[]) {
  let n = 0
  const ecke = (x: number, y: number, c: readonly number[]) => {
    ziel[n++] = x; ziel[n++] = y; ziel[n++] = c[0]; ziel[n++] = c[1]; ziel[n++] = c[2]; ziel[n++] = 1
  }
  const reihe = STRAHLEN.map((s) => ({ s, u: klemm((RASTET[s.buendel] - t) / ZEIT.flug) })).filter((q) => q.u < 1).sort((a, b) => a.u - b.u)
  for (const { s, u } of reihe) klinge(ecke, s, u, rein, glanz(s.buendel), dunkel)
  return n / WERTE
}
type Ecke = (x: number, y: number, c: readonly number[]) => void
/** Wo eine Klinge liegt: `ort` folgt ihrer Mitte vom Fuß (0) zur Spitze (1), `breite` ist die halbe Breite dort */
function klingenlage(teil: Strahl['teil'], winkel: number, u: number, rein: number) {
    const laenge = (teil.bis - MASS.von) * (1 - rein)
    if (laenge < 0.01) return null
    const { groesse: g, dreh, bogen, laenge: streckung } = bahn(u)
    // Fuß auf der Spirale; von dort ein Kreisbogen, dessen Spitze nachgezogen wird
    const am = winkel - dreh
    const fr = (MASS.von - rein * 0.4) * g
    const [fx, fy] = [Math.sin(am) * fr, -Math.cos(am) * fr]
    const start = am - bogen * 0.3
    const l = laenge * g * streckung
    const ort = (x: number) => {
      const w = start - bogen * x
      // Kreisbogen vom Fuß bis x; fast gerade: Sehne statt durch null zu teilen
      const halb = (bogen * x) / 2
      const sehne = l * x * (halb < 1e-3 ? 1 : Math.sin(halb) / halb)
      return { x: fx + Math.sin(start - halb) * sehne, y: fy - Math.cos(start - halb) * sehne, tx: Math.sin(w), ty: -Math.cos(w) }
    }
    const breite = (x: number) => teil.b * (x < teil.knick ? teil.fuss + (1 - teil.fuss) * (x / teil.knick) : (1 - x) / (1 - teil.knick)) * (1 - 0.4 * rein) * g
    return { ort, breite }
}
function klinge(ecke: Ecke, { teil, winkel }: Strahl, u: number, rein: number, hell: number, dunkel: readonly number[]) {
    const lage = klingenlage(teil, winkel, u, rein)
    if (!lage) return
    const { ort, breite } = lage
    // Am Platz gelten die festen Tonstufen der fertigen Sonne; je weiter weg, desto fließender
    const lose = weich(0, 0.42, u)
    const quer = Math.cos(winkel) * LICHT[0] + Math.sin(winkel) * LICHT[1]
    const zu = Math.sin(winkel) * LICHT[0] - Math.cos(winkel) * LICHT[1]
    // Ganz vorn liegt die Klinge im Schatten, damit der Blick in die Tiefe geht
    const tiefe = 1 - 0.24 * weich(0.3, 0.95, u)
    const farbe = (seite: number, qx: number, zx: number): number[] => {
      const fest = TON[tonstufe(quer * seite, zu)]
      const los = tonFliessend(0.56 + qx * seite * 0.46 + zx * 0.14)
      return fest.map((v, i) => {
        const c = (v + (los[i] - v) * lose) * tiefe
        return hell > 1 ? c + (HELLER[i] - c) * (hell - 1) : dunkel[i] + (c - dunkel[i]) * hell
      })
    }
    const q = schnitte(teil.knick).map((x) => {
      const o = ort(x)
      const w = breite(x)
      const [nx, ny] = [-o.ty, o.tx]
      // In der Kurve legt sich die Klinge: Der Grat wandert zur Innenseite, eine Fläche wird breiter
      const [qx, zx] = [nx * LICHT[0] + ny * LICHT[1], o.tx * LICHT[0] + o.ty * LICHT[1]]
      return { x: o.x, y: o.y, nx, ny, w, grat: 0.5 * weich(0, 0.8, u) * w, links: farbe(-1, qx, zx), rechts: farbe(1, qx, zx) }
    })
    // Kante nach unten links: gibt der Klinge Dicke, solange sie nah ist
    const dicke = 0.22 * weich(0.02, 0.5, u)
    if (dicke > 0.001)
      for (let i = 0; i < STUFEN; i++) {
        const [a, b] = [q[i], q[i + 1]]
        const [da, db] = [a.w * dicke, b.w * dicke]
        const [ux, uy] = [-LICHT[0], -LICHT[1]]
        ecke(a.x - a.nx * a.w + ux * da, a.y - a.ny * a.w + uy * da, RUECKEN); ecke(a.x + a.nx * a.w + ux * da, a.y + a.ny * a.w + uy * da, RUECKEN); ecke(b.x - b.nx * b.w + ux * db, b.y - b.ny * b.w + uy * db, RUECKEN)
        ecke(a.x + a.nx * a.w + ux * da, a.y + a.ny * a.w + uy * da, RUECKEN); ecke(b.x + b.nx * b.w + ux * db, b.y + b.ny * b.w + uy * db, RUECKEN); ecke(b.x - b.nx * b.w + ux * db, b.y - b.ny * b.w + uy * db, RUECKEN)
      }
    for (let i = 0; i < STUFEN; i++) {
      const [a, b] = [q[i], q[i + 1]]
      for (const seite of [-1, 1]) {
        const [ca, cb] = seite < 0 ? [a.links, b.links] : [a.rechts, b.rechts]
        const [rx, ry, sx, sy] = [a.x + a.nx * a.grat, a.y + a.ny * a.grat, b.x + b.nx * b.grat, b.y + b.ny * b.grat]
        const [ox, oy, vx, vy] = [a.x + a.nx * a.w * seite, a.y + a.ny * a.w * seite, b.x + b.nx * b.w * seite, b.y + b.ny * b.w * seite]
        ecke(rx, ry, ca); ecke(ox, oy, ca); ecke(sx, sy, cb); ecke(ox, oy, ca); ecke(vx, vy, cb); ecke(sx, sy, cb)
      }
    }
}
/** Dreht ein Bündel von seinem Ort bei `u` gerade nach oben und bringt es auf seine Größe am Platz */
export function hinstellen(k: number, u: number) {
  const { groesse, dreh } = bahn(u)
  const a = dreh - (k * Math.PI) / 4
  const [c, s] = [Math.cos(a) / groesse, Math.sin(a) / groesse]
  return (x: number, y: number): [number, number] => [x * c - y * s, x * s + y * c]
}
/** Ein Bündel, wie es bei `u` aussieht, aber gerade hingestellt (nach oben, in der Größe am Platz): Vorlage für ebenen.ts, die es dreht und vergrößert */
export function buendelform(ziel: Float32Array, k: number, u: number, hell: number, nur = -1) {
  const gerade = hinstellen(k, u)
  let n = 0
  const kasten = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }
  const ecke: Ecke = (x, y, f) => {
    const [px, py] = gerade(x, y)
    kasten.x0 = Math.min(kasten.x0, px); kasten.x1 = Math.max(kasten.x1, px); kasten.y0 = Math.min(kasten.y0, py); kasten.y1 = Math.max(kasten.y1, py)
    ziel[n++] = px; ziel[n++] = py; ziel[n++] = f[0]; ziel[n++] = f[1]; ziel[n++] = f[2]; ziel[n++] = 1
  }
  STRAHLEN.filter((q) => q.buendel === k).forEach((q, i) => { if (nur < 0 || i === nur) klinge(ecke, q, u, 0, hell, [0, 0, 0]) })
  return { zahl: n / WERTE, kasten }
}
/** Umriss eines Bündels bei `u`, wo es wirklich ist (Scheibenradien um die Sonne): danach richtet ebenen.ts die Vorlagen aus. `nur`: nur dieser Strahl des Bündels */
export function umriss(k: number, u: number, nur = -1): [number, number][] {
  return STRAHLEN.filter((s) => s.buendel === k).filter((_, i) => nur < 0 || i === nur).flatMap(({ teil, winkel }) => {
    const { ort, breite } = klingenlage(teil, winkel, u, 0)!
    return [0, 0.2, 0.4, 0.6, 0.8, 1].flatMap((x) => {
      const [o, w] = [ort(x), breite(x)]
      return [[o.x - o.ty * w, o.y + o.tx * w], [o.x + o.ty * w, o.y - o.tx * w]] as [number, number][]
    })
  })
}
export const BUENDEL_WERTE = (PUNKTE / 8) * WERTE

export const KLINGE_ECKEN = `#version 300 es
in vec2 e;in vec4 farbe;uniform vec2 mitte,bild,schub;uniform float r;out vec4 c;
void main(){vec2 p=mitte+vec2(e.x+schub.x,-e.y-schub.y)*r;gl_Position=vec4(p/bild*2.-1.,0.,1.);c=farbe;}`
export const KLINGE_FARBE = `#version 300 es
precision mediump float;in vec4 c;uniform vec4 ton;uniform float misch,deckt;out vec4 aus;
void main(){aus=vec4(mix(c.rgb,ton.rgb,misch),1.)*deckt;}`

/* ---------------- Hintergrund und Scheibe ---------------- */
const ECKEN = `#version 300 es
in vec2 e;void main(){gl_Position=vec4(e,0.,1.);}`
const FARBE = `#version 300 es
precision highp float;
uniform vec2 mitte;uniform float r,t,fahrt,scheibe,mass,hoehe;uniform float ring[${RINGE.length}];uniform float morgen;uniform vec3 rot[${MORGEN.length}];
uniform vec4 ueber;uniform vec3 stern,luft[4];uniform vec2 lage;uniform float mond,hof;
out vec4 aus;
float kante(float d,float w){return 1.-smoothstep(-w,w,d);}
// Himmel der Szene, gleicher Verlauf wie in himmel.tsx
vec3 himmel(float y){float v=clamp((y-lage.x)/max(1.,lage.y-lage.x),0.,1.);
  return v<.42?mix(luft[0],luft[1],v/.42):v<.76?mix(luft[1],luft[2],(v-.42)/.34):mix(luft[2],luft[3],(v-.76)/.24);}
void main(){
  vec2 p=(gl_FragCoord.xy-mitte)/r;p.y=-p.y;float w=.75/r;float len=length(p),lr=len*mass,wr=w*mass;float oben=hoehe-gl_FragCoord.y;
  // Nacht in Petrol: flache Ringe ziehen auf einen zu, so fliegt man in die Tiefe
  vec3 c=${v3(NACHT)};
  float zug=smoothstep(.02,.4,t);
  // Morgenrot: wandert als weicher Verlauf von der Sonne nach außen, die Ringe der Nacht gehen darin auf
  float m=clamp(morgen-lr*${f((SAUM * WEG) / FERN)},0.,1.);
  if(m<1.&&zug>0.){float u=log2(max(lr,.05))*1.1+fahrt;float n=mod(floor(u),2.);float x=fract(u),wu=wr/max(lr,.05)*1.6;
    float hell=n<.5?smoothstep(0.,wu,x):1.-smoothstep(0.,wu,x);c=mix(c,${v3('#0f4d53')},hell*zug);
    c=mix(c,${v3('#17656a')},kante(lr-scheibe*1.9-.12,wr)*step(.03,scheibe));}
  if(m>0.){float x=m*m*(3.-2.*m)*${f(MORGEN.length - 1.0001)};int i=int(x);vec3 warm=mix(rot[i],rot[i+1],fract(x));c=mix(c,warm,smoothstep(0.,.25,m));}
  // Zwei flache Ringe wachsen aus der Scheibe heraus
  ${RINGE.map(([farbe], i) => (i ? `c=mix(c,${v3(farbe)},kante(lr-ring[${i}],wr)*ring[0]);` : '')).join('\n  ')}
  // Übergang: Der Himmel der Uhrzeit breitet sich von der Sonne aus
  if(ueber.y>0.){vec3 h=himmel(oben),warm=${v3('#ec9d62')};float q=.2+ueber.y*.13;
    c=mix(c,mix(h,warm,.7),1.-smoothstep(-q,q,lr-ueber.y));c=mix(c,mix(h,warm,.3),1.-smoothstep(-q,q,lr-ueber.y*.74));c=mix(c,h,1.-smoothstep(-q,q,lr-ueber.y*.48));
    float a=len/hof;c=mix(c,stern,ueber.x*(a<.35?mix(.75,.28,a/.35):mix(.28,0.,clamp((a-.35)/.65,0.,1.))));}
  float da=0.;
  if(scheibe>.004){
    vec2 n=p/scheibe;float wn=w/scheibe;
    vec3 s=mix(${v3(GOLD_S)},${v3(GOLD_L)},kante(length(n-vec2(${f(SICHEL.x)},${f(SICHEL.y)}))-${f(SICHEL.r)},wn));
    vec3 ziel=stern;if(mond>.5){float x=min(min(length(n*.86-vec2(-.24,-.2))-.17,length(n*.86-vec2(.3,.12))-.22),length(n*.86-vec2(-.1,.4))-.12);ziel=mix(ziel,mix(stern,luft[1],.32),kante(x,wn));}
    s=mix(s,ziel,ueber.x);da=kante(length(n)-1.,wn);c=mix(c,s,da);
  }
  // Von unten nach oben wird die App frei; die Sonne bleibt deckend, bis sie am Platz ist
  float deckt=mix(1.-smoothstep(ueber.z,ueber.z+.34,oben/hoehe),1.,da);deckt=mix(deckt,min(deckt,ueber.w),da);
  aus=vec4(c*deckt,deckt);
}`

export interface Leinwand {
  width: number
  height: number
  getContext(art: 'webgl2', o?: WebGLContextAttributes): WebGL2RenderingContext | null
}
export interface Zeichnung {
  /** Zeitpunkt des ersten Bildes */
  ab: number
  zeit: { morgen?: number; rot?: number; scheibe?: number; name: number; steht: number; ende: number; uebergang: number }
  groesse(b: number, h: number, dichte: number): void
  /** Zeichnet zur Probe, bevor etwas zu sehen ist, und gibt die Dauer eines Bildes in Millisekunden zurück */
  probe?(): number
  /** Wohin die Sonne im Übergang wandert; ohne Ziel (keine Szene) bleibt sie stehen und löst sich auf */
  zielen(z: Landeplatz | null): void
  /** Ladeanzeige: Anteil 0–1; die Bündel leuchten der Reihe nach auf */
  laden(anteil: number): void
  /** Malt den Stand nach t Sekunden; `ueber` = Fortschritt des Übergangs in die Szene von 0 bis 1 */
  bild(t: number, ruhig?: boolean, ueber?: number): void
}

/** Richtet die Zeichnung ein. Gibt null zurück, wenn das Gerät das nicht kann. */
export function einrichten(leinwand: Leinwand, b: number, h: number, dichte: number, { festhalten = false }: { festhalten?: boolean } = {}): Zeichnung | null {
  const gl = leinwand.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: festhalten })
  if (!gl) return null
  const programm = (ecken: string, farbe: string) => {
    const p = gl.createProgram()
    for (const [art, text] of [[gl.VERTEX_SHADER, ecken], [gl.FRAGMENT_SHADER, farbe]] as const) {
      const s = gl.createShader(art)!
      gl.shaderSource(s, text)
      gl.compileShader(s)
      gl.attachShader(p, s)
    }
    gl.linkProgram(p)
    if (gl.getProgramParameter(p, gl.LINK_STATUS)) return p
    console.error('Intro:', gl.getProgramInfoLog(p), ...(gl.getAttachedShaders(p) ?? []).map((s) => gl.getShaderInfoLog(s)))
    return null
  }
  const [grund, klinge] = [programm(ECKEN, FARBE), programm(KLINGE_ECKEN, KLINGE_FARBE)]
  if (!grund || !klinge) return null
  const flaeche = gl.createVertexArray()
  gl.bindVertexArray(flaeche)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(gl.getAttribLocation(grund, 'e'))
  gl.vertexAttribPointer(gl.getAttribLocation(grund, 'e'), 2, gl.FLOAT, false, 0, 0)
  const ecken = new Float32Array(PUNKTE * WERTE)
  const feld = gl.createVertexArray()
  gl.bindVertexArray(feld)
  const speicher = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, speicher)
  gl.bufferData(gl.ARRAY_BUFFER, ecken.byteLength, gl.DYNAMIC_DRAW)
  for (const [name, zahl, ab] of [['e', 2, 0], ['farbe', 4, 8]] as const) {
    const o = gl.getAttribLocation(klinge, name)
    gl.enableVertexAttribArray(o)
    gl.vertexAttribPointer(o, zahl, gl.FLOAT, false, WERTE * 4, ab)
  }
  const namen = (p: WebGLProgram, l: string[]) => Object.fromEntries(l.map((n) => [n, gl.getUniformLocation(p, n)]))
  const u = namen(grund, ['mitte', 'r', 't', 'scheibe', 'mass', 'hoehe', 'ring', 'ueber', 'morgen', 'rot', 'fahrt', 'stern', 'luft', 'lage', 'mond', 'hof'])
  const v = namen(klinge, ['mitte', 'bild', 'schub', 'r', 'ton', 'misch', 'deckt'])
  let ort = lage(b, h)
  let ziel: Landeplatz | null = null
  let [anteil, gezeigt, ladeAb, vorhin] = [-1, 0, -1, 0]
  const zielen = (z: Landeplatz | null) => {
    ziel = z
    if (!z) return
    gl.useProgram(grund)
    gl.uniform3fv(u.stern, rgb(z.farbe))
    gl.uniform3fv(u.luft, z.himmel.flatMap(rgb))
    gl.uniform2f(u.lage, z.oben * dichte, z.horizont * dichte)
    gl.uniform1f(u.mond, z.mond ? 1 : 0)
    gl.uniform1f(u.hof, z.mond ? 3.4 / 0.86 : 5.4)
  }
  const groesse = (nb: number, nh: number, nd: number) => {
    ;[b, h, dichte] = [nb, nh, nd]
    leinwand.width = Math.round(b * dichte)
    leinwand.height = Math.round(h * dichte)
    gl.viewport(0, 0, leinwand.width, leinwand.height)
    ort = lage(b, h)
    gl.useProgram(grund)
    gl.uniform1f(u.hoehe, leinwand.height)
    gl.uniform3fv(u.rot, MORGEN.flatMap(rgb))
    zielen(ziel)
  }
  groesse(b, h, dichte)
  const ringe = new Float32Array(RINGE.length)
  const dunkel = rgb('#8a4238')
  const zeichnung: Zeichnung = {
    ab: 0,
    zeit: ZEIT,
    groesse,
    probe() {
      const pixel = new Uint8Array(4)
      const messen = (t: number) => {
        const ab = performance.now()
        zeichnung.bild(t)
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel) // wartet, bis die Grafikkarte fertig ist
        return performance.now() - ab
      }
      messen(1.4) // das erste Mal richtet sie sich noch ein
      const dauer = Math.min(messen(1.5), messen(1.6))
      zeichnung.bild(0)
      vorhin = 0
      return dauer
    },
    zielen,
    laden(n) {
      if (anteil < 0) gezeigt = n
      anteil = n
    },
    bild(t, ruhig = false, ueber = 0) {
      const reise = ziel ? { x: weich(0.05, 0.68, ueber), y: weich(0, 0.63, ueber), r: weich(0, 0.65, ueber) } : { x: 0, y: 0, r: 0 }
      const r = ort.r * Math.pow(ziel ? ziel.r / ort.r : 1, reise.r)
      const [x, y] = ziel ? [ort.x + (ziel.x - ort.x) * reise.x, ort.y + (ziel.y - ort.y) * reise.y] : [ort.x, ort.y]
      const voll = Math.hypot(b, h) / ort.r
      const dt = Math.min(0.05, Math.max(0, t - vorhin))
      vorhin = t
      // Ladeanzeige: erst werden die Strahlen matt, dann leuchten sie der Reihe nach auf
      if (anteil >= 0 && ladeAb < 0) ladeAb = t
      gezeigt += Math.max(0, anteil - gezeigt) * Math.min(1, dt * 7)
      const laedt = ladeAb < 0 ? 0 : weich(0, 0.35, t - ladeAb) * (1 - weich(0, 0.18, ueber))
      const an = (k: number) => {
        const l = klemm(gezeigt * 8 - k + 0.02)
        // Das nächste Bündel atmet: Es geht weiter
        const naechstes = gezeigt * 8 >= k - 0.02 && l < 1 && !ruhig ? 0.24 + 0.24 * Math.sin((t - ladeAb) * 5.2 - 1.2) : 0
        return Math.max(l, naechstes)
      }
      const glanz = (k: number) => {
        // Beim Anlegen leuchtet das Bündel einmal sanft auf
        const seit = (t - RASTET[k] + 0.22) / 0.6
        const blitz = seit > 0 && seit < 1 && !ruhig ? 0.42 * Math.sin(Math.PI * seit) ** 2 : 0
        return 1 - laedt * (1 - an(k)) * 0.78 + blitz
      }
      // Scheibe entsteht weit weg und kommt näher; jedes ankommende Bündel lässt sie ein klein wenig atmen
      let stoss = 0
      for (const a of RASTET) { const x = (t - a + 0.18) / 0.55; if (x > 0 && x < 1) stoss += 0.011 * Math.sin(Math.PI * x) ** 2 }
      const scheibe = ruhig ? 1 : 1 - Math.pow(1 - klemm((t - 0.1) / 2.1), 2) + stoss
      ringe[0] = ruhig ? 1 : weich(0, 0.9, t - ZEIT.morgen - 0.25)
      for (const i of [1, 2]) {
        const x = ruhig ? 1 : klemm((t - ZEIT.morgen - 0.15 - (i - 1) * 0.22) / 1.7)
        ringe[i] = RINGE[i][1] * (1 - Math.pow(1 - x, 3)) * (1 + (ruhig ? 0 : 0.012 * Math.sin(t * 2.2 - i) * x))
      }
      const [px, py] = [x * dichte, leinwand.height - y * dichte]
      gl.useProgram(grund)
      gl.uniform2f(u.mitte, px, py)
      gl.uniform1f(u.r, r * dichte)
      gl.uniform1f(u.mass, r / ort.r)
      const auf = weich(-0.06, 0.94, ueber)
      const deckt = ziel ? 1 - weich(0.62, 0.84, ueber) : 1 - weich(0.3, 0.9, ueber)
      gl.uniform4f(u.ueber, ziel ? weich(0.26, 0.64, ueber) : 0, ziel ? (weich(-0.1, 0.95, ueber) - weich(-0.1, 0.95, 0)) * voll * 2.7 : 0, ueber > 0 ? 1.02 - 1.4 * auf : 2, deckt)
      gl.uniform1f(u.t, t)
      // Der Flug in die Tiefe wird langsamer und bleibt stehen, wenn die Sonne fertig ist
      gl.uniform1f(u.fahrt, 2.3 * (1 - Math.pow(1 - klemm(t / 2.6), 2)))
      gl.uniform1f(u.morgen, ruhig ? 9 : ((t - ZEIT.morgen) / ZEIT.rot) * (1 + SAUM * WEG))
      gl.uniform1f(u.scheibe, Math.max(0, scheibe))
      gl.uniform1fv(u.ring, ringe)
      gl.disable(gl.BLEND)
      gl.bindVertexArray(flaeche)
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      const zahl = klingen(ecken, t, ziel ? weich(0, 0.5, ueber) : 0, glanz, dunkel)
      if (!zahl) return
      gl.useProgram(klinge)
      gl.uniform2f(v.mitte, px, py)
      gl.uniform2f(v.bild, leinwand.width, leinwand.height)
      gl.uniform1f(v.r, r * dichte)
      gl.uniform2f(v.schub, 0, 0)
      gl.uniform4f(v.ton, ...(ziel ? rgb(ziel.farbe) : [0, 0, 0] as [number, number, number]), 1)
      gl.uniform1f(v.misch, ziel ? weich(0.2, 0.5, ueber) : 0)
      gl.uniform1f(v.deckt, ueber > 0 ? deckt : 1)
      gl.bindVertexArray(feld)
      gl.bindBuffer(gl.ARRAY_BUFFER, speicher)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, ecken, 0, zahl * WERTE)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      gl.drawArrays(gl.TRIANGLES, 0, zahl)
      gl.bindVertexArray(null)
    },
  }
  return zeichnung
}
