// Zeichnet das Intro auf der Grafikkarte: Die acht Strahlenbündel der Sonne kommen riesig vom Bildrand, ziehen in einer Spirale in die Tiefe
// und rasten eines nach dem anderen an der Scheibe ein, die dort entsteht. Danach zeigt dieselbe Sonne, wie weit die App geladen ist, und
// wandert an ihren Platz am Himmel der Szene. Jede Klinge ist von Anfang an genau der Strahl, der später an der Sonne sitzt (sonnenform.ts).
// Alles flach und kantig: vier Tonstufen, harte Grenzen. Läuft in einem eigenen Arbeiter (arbeiter.ts). Längen in Scheibenradien, y nach unten.
import type { Landeplatz } from './buehne.ts'
import { GOLD_L, GOLD_S, HELL, type Klinge, LICHT, MASS, SICHEL, TOENE, tonstufe } from './sonnenform.ts'

export const NACHT = '#0b3f45'
export const ABEND = '#7b2632'
/** Flache Ringe um die fertige Sonne, von außen nach innen: Farbe, Radius */
const RINGE: [string, number][] = [
  [ABEND, 0], // füllt das ganze Bild
  ['#9a3a3a', 4.3],
  ['#bb4f3e', 3.15],
]
/** Ablauf in Sekunden; ab `ende` darf der Übergang beginnen, er dauert `uebergang` */
export const ZEIT = { flug: 1.24, rast: 0.98, abstand: 0.085, nach: 0.26, morgen: 1.02, name: 1.72, steht: 2.0, ende: 2.92, uebergang: 0.68 }

/** Mitte und Scheibenradius in Bildpunkten */
export function lage(b: number, h: number) {
  const r = Math.min(b * 0.36, h * 0.28, 270) / MASS.mitte.bis
  return { x: b / 2, y: h * (h > b ? 0.43 : 0.41), r }
}

const klemm = (x: number) => Math.min(1, Math.max(0, x))
const weich = (a: number, b: number, x: number) => {
  const t = klemm((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
/** Kurz über das Ziel hinaus und zurück */
const feder = (x: number) => (x <= 0 ? 0 : 1 - Math.exp(-9 * x) * (Math.cos(9 * x) + Math.sin(9 * x)))

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number]
const v3 = (h: string) => `vec3(${rgb(h).map((n) => n.toFixed(4)).join(',')})`
const f = (n: number) => n.toFixed(5)

/* ---------------- Klingen ---------------- */
interface Strahl { buendel: number; winkel: number; teil: Klinge }
const STRAHLEN: Strahl[] = Array.from({ length: 8 }, (_, k) =>
  ([[-1, MASS.seite], [1, MASS.seite], [0, MASS.mitte]] as const).map(([s, teil]) => ({ buendel: k, winkel: ((k * 45 + s * teil.grad) * Math.PI) / 180, teil })),
).flat()
/** Wann der Fuß des Bündels sitzt; die Spitze kommt `nach` später an, dadurch biegt sich die Klinge unterwegs wie ein Band */
const RASTET = Array.from({ length: 8 }, (_, k) => ZEIT.rast + k * ZEIT.abstand)
const STUFEN = 30
/** Dicht am Fuß und genau am Knick teilen */
const SCHNITTE = Array.from({ length: STUFEN + 1 }, (_, i) => i / STUFEN)
const WERTE = 6 // x, y, r, g, b, vor
const PUNKTE = STRAHLEN.length * STUFEN * (6 + 6 + 6)
const TON = TOENE.map(rgb)
const [HELLER, RUECKEN] = [rgb(HELL), rgb('#8a4a2a')]

/** Schreibt alle Klingen zum Zeitpunkt t in `ziel`; gibt die Zahl der Eckpunkte zurück. `glanz(k)`: 0 dunkel … 1 normal … 2 kurz aufleuchten */
function klingen(ziel: Float32Array, t: number, rein: number, glanz: (k: number) => number, dunkel: readonly number[]) {
  let n = 0
  const ecke = (x: number, y: number, c: readonly number[]) => {
    ziel[n++] = x; ziel[n++] = y; ziel[n++] = c[0]; ziel[n++] = c[1]; ziel[n++] = c[2]; ziel[n++] = 1
  }
  /** Rest des Weges an der Stelle x der Klinge: 1 weit vorn an der Kamera, 0 am Platz */
  const rest = (k: number, x: number) => (RASTET[k] + x * ZEIT.nach - t) / ZEIT.flug
  const reihe = STRAHLEN.map((s, i) => ({ s, i, vorn: rest(s.buendel, 0.5) })).filter((q) => q.vorn < 1.12).sort((a, b) => a.vorn - b.vorn)
  for (const { s } of reihe) {
    const { teil, winkel, buendel } = s
    const seit = t - RASTET[buendel] - ZEIT.nach * 0.6
    // Beim Einrasten kurz an die Scheibe gedrückt; im Übergang ziehen sich die Strahlen zurück
    const druck = seit > 0 ? 0.07 * Math.exp(-11 * seit) * Math.sin(20 * seit) : 0
    const laenge = (teil.bis - MASS.von) * (1 - rein)
    if (laenge < 0.01) continue
    const ort = (x: number): [number, number, number, number] => {
      const m = Math.max(0, rest(buendel, x))
      const z = Math.exp(2.5 * m * (0.5 + 0.5 * m) * (m < 1 ? 1 : 1 + (m - 1)))
      const a = winkel - 4.1 * Math.pow(m, 1.25)
      const r = (MASS.von - druck - rein * 0.4 + x * laenge) * z
      return [Math.sin(a) * r, -Math.cos(a) * r, z, m]
    }
    // Unterwegs läuft auch der Fuß spitz zu, am Platz hat er die Breite der fertigen Sonne
    const fuss = (m: number) => teil.fuss * (1 - Math.min(1, m * 3.2))
    const breite = (x: number, m: number) => teil.b * (x < teil.knick ? fuss(m) + (1 - fuss(m)) * (x / teil.knick) : (1 - x) / (1 - teil.knick)) * (1 - 0.4 * rein)
    const g = glanz(buendel)
    const farbe = (stufe: number, m: number): readonly number[] => {
      const c = TON[stufe]
      if (g > 1) return c.map((v, i) => v + (HELLER[i] - v) * (g - 1))
      const d = Math.min(1, g)
      // Ganz vorn liegt die Klinge im Schatten, damit der Blick in die Tiefe geht
      const tiefe = m > 0.66 ? 0.8 : m > 0.4 ? 0.92 : 1
      return c.map((v, i) => (dunkel[i] + (v - dunkel[i]) * d) * tiefe)
    }
    // Querschnitte mit Richtung und Grat
    const q = SCHNITTE.map((x) => {
      const [px, py, z, m] = ort(x)
      const [ax, ay] = ort(Math.max(0, x - 0.012))
      const [bx, by] = ort(Math.min(1, x + 0.012))
      const l = Math.hypot(bx - ax, by - ay) || 1
      const [tx, ty] = [(bx - ax) / l, (by - ay) / l] // zur Spitze hin
      const w = breite(x, m) * z
      // In der Kurve legt sich die Klinge: Der Grat wandert zur Innenseite, eine Fläche wird breiter
      const grat = Math.min(0.62, m * 2.1) * w
      return { x: px, y: py, nx: -ty, ny: tx, tx, ty, w, z, m, grat }
    })
    // Kante nach unten links: gibt der Klinge Dicke, solange sie nah ist
    for (let i = 0; i < STUFEN; i++) {
      const [a, b] = [q[i], q[i + 1]]
      const [da, db] = [a.w * 0.24 * Math.min(1, a.m * 3), b.w * 0.24 * Math.min(1, b.m * 3)]
      if (da + db < 0.002) continue
      const [ux, uy] = [-LICHT[0], -LICHT[1]]
      ecke(a.x - a.nx * a.w + ux * da, a.y - a.ny * a.w + uy * da, RUECKEN); ecke(a.x + a.nx * a.w + ux * da, a.y + a.ny * a.w + uy * da, RUECKEN); ecke(b.x - b.nx * b.w + ux * db, b.y - b.ny * b.w + uy * db, RUECKEN)
      ecke(a.x + a.nx * a.w + ux * da, a.y + a.ny * a.w + uy * da, RUECKEN); ecke(b.x + b.nx * b.w + ux * db, b.y + b.ny * b.w + uy * db, RUECKEN); ecke(b.x - b.nx * b.w + ux * db, b.y - b.ny * b.w + uy * db, RUECKEN)
    }
    for (let i = 0; i < STUFEN; i++) {
      const [a, b] = [q[i], q[i + 1]]
      const quer = a.nx * LICHT[0] + a.ny * LICHT[1]
      const zu = a.tx * LICHT[0] + a.ty * LICHT[1]
      for (const seite of [-1, 1]) {
        const c = farbe(tonstufe(quer * seite, zu), a.m)
        const [ga, gb] = [a.grat, b.grat]
        const [rx, ry, sx, sy] = [a.x + a.nx * ga, a.y + a.ny * ga, b.x + b.nx * gb, b.y + b.ny * gb]
        const [ox, oy, vx, vy] = [a.x + a.nx * a.w * seite, a.y + a.ny * a.w * seite, b.x + b.nx * b.w * seite, b.y + b.ny * b.w * seite]
        ecke(rx, ry, c); ecke(ox, oy, c); ecke(sx, sy, c); ecke(ox, oy, c); ecke(vx, vy, c); ecke(sx, sy, c)
      }
    }
  }
  return n / WERTE
}

const KLINGE_ECKEN = `#version 300 es
in vec2 e;in vec4 farbe;uniform vec2 mitte,bild,schub;uniform float r;out vec4 c;
void main(){vec2 p=mitte+vec2(e.x+schub.x,-e.y-schub.y)*r;gl_Position=vec4(p/bild*2.-1.,0.,1.);c=farbe;}`
const KLINGE_FARBE = `#version 300 es
precision mediump float;in vec4 c;uniform vec4 ton;uniform float misch,deckt;out vec4 aus;
void main(){aus=vec4(mix(c.rgb,ton.rgb,misch),1.)*deckt;}`

/* ---------------- Hintergrund und Scheibe ---------------- */
const ECKEN = `#version 300 es
in vec2 e;void main(){gl_Position=vec4(e,0.,1.);}`
const FARBE = `#version 300 es
precision highp float;
uniform vec2 mitte;uniform float r,t,scheibe,mass,hoehe;uniform float ring[${RINGE.length}];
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
  if(ring[0]<40.&&zug>0.){float u=log2(max(lr,.05))*1.1+1.9*t*(1.-.22*t);float n=mod(floor(u),2.);float x=fract(u),wu=wr/max(lr,.05)*1.6;
    float hell=n<.5?smoothstep(0.,wu,x):1.-smoothstep(0.,wu,x);c=mix(c,${v3('#0f4d53')},hell*zug);
    c=mix(c,${v3('#17656a')},kante(lr-scheibe*1.9-.12,wr)*step(.03,scheibe));}
  // Morgenrot in flachen Ringen aus der Scheibe heraus
  ${RINGE.map(([farbe], i) => `c=mix(c,${v3(farbe)},kante(lr-ring[${i}],wr));`).join('\n  ')}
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
  zeit: { morgen?: number; scheibe?: number; name: number; steht: number; ende: number; uebergang: number }
  groesse(b: number, h: number, dichte: number): void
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
  const u = namen(grund, ['mitte', 'r', 't', 'scheibe', 'mass', 'hoehe', 'ring', 'ueber', 'stern', 'luft', 'lage', 'mond', 'hof'])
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
    zielen(ziel)
  }
  groesse(b, h, dichte)
  const ringe = new Float32Array(RINGE.length)
  const dunkel = rgb('#8a4238')
  return {
    ab: 0,
    zeit: ZEIT,
    groesse,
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
        const seit = t - RASTET[k] - ZEIT.nach * 0.5
        const blitz = seit > 0 && !ruhig ? klemm(1 - seit / 0.18) * 0.55 : 0
        return 1 - laedt * (1 - an(k)) * 0.78 + blitz
      }
      // Scheibe entsteht weit weg und kommt näher; jeder einrastende Strahl gibt ihr einen kleinen Stoß
      let stoss = 0
      for (const a of RASTET) { const s = t - a - 0.12; if (s > 0) stoss += 0.022 * Math.exp(-10 * s) * Math.sin(18 * s) }
      const scheibe = ruhig ? 1 : Math.pow(klemm((t - 0.12) / 0.98), 1.7) * (1 + 0.06 * Math.sin(Math.PI * weich(0.95, 1.35, t))) - stoss
      ringe.forEach((_, i) => {
        const s = klemm((t - ZEIT.morgen - i * 0.13) / 0.62)
        ringe[i] = s <= 0 ? -1 : i ? RINGE[i][1] * (ruhig ? 1 : feder(s * 0.62) * (1 + 0.012 * Math.sin(t * 2.2 - i))) : s >= 1 ? 99 : voll * 1.05 * (1 - Math.pow(1 - s, 2.2))
      })
      const [px, py] = [x * dichte, leinwand.height - y * dichte]
      gl.useProgram(grund)
      gl.uniform2f(u.mitte, px, py)
      gl.uniform1f(u.r, r * dichte)
      gl.uniform1f(u.mass, r / ort.r)
      const auf = weich(-0.06, 0.94, ueber)
      const deckt = ziel ? 1 - weich(0.62, 0.84, ueber) : 1 - weich(0.3, 0.9, ueber)
      gl.uniform4f(u.ueber, ziel ? weich(0.26, 0.64, ueber) : 0, ziel ? (weich(-0.1, 0.95, ueber) - weich(-0.1, 0.95, 0)) * voll * 2.7 : 0, ueber > 0 ? 1.02 - 1.4 * auf : 2, deckt)
      gl.uniform1f(u.t, t)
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
}
