// Zeichnet das Intro auf der Grafikkarte: goldene Tropfen wirbeln, verschmelzen zur Scheibe, daraus schießen die acht Strahlenbündel.
// Läuft in einem eigenen Arbeiter (arbeiter.ts), damit das Laden der App nicht stört. Alle Längen in Scheibenradien, y zeigt nach unten.
import { GOLD, GOLD_L, GOLD_S, HELL, LICHT, MASS } from './sonnenform.ts'

export const NACHT = '#0b3f45'
/** Ringe um die Sonne wie im Logo, von innen nach außen: Farbe, Radius */
export const RINGE: [string, number][] = [
  ['#dd7446', 2.3],
  ['#cc5f41', 2.95],
  ['#bb4a3c', 3.7],
  ['#a53c3a', 4.7],
  ['#8f2f38', 6.2],
]
export const ABEND = '#7b2632'
/** Ablauf in Sekunden */
export const ZEIT = { scheibe: 1.8, strahlen: 2.25, abstand: 0.085, name: 3.0, steht: 3.3, ende: 4.8 }

/** Mitte und Scheibenradius in Bildpunkten */
export function lage(b: number, h: number) {
  const r = Math.min(b * 0.34, h * 0.28, 270) / MASS.mitte.bis
  return { x: b / 2, y: h * (h > b ? 0.43 : 0.41), r }
}

const zufall = (n: number) => {
  const x = Math.sin(n * 127.1 + 3.7) * 43758.5453
  return x - Math.floor(x)
}
const klemm = (x: number) => Math.min(1, Math.max(0, x))
const weich = (a: number, b: number, x: number) => {
  const t = klemm((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** Drei Bahnen: Auf derselben Bahn holen sich die Tropfen ein, werden zu Bändern und reißen wieder. Innen schneller, wie im Strudel. */
const BAHNEN = [
  { zahl: 3, ab: 1.12, tempo: 5.0, r: 0.25, ankunft: 1.22, dauer: 0.16 },
  { zahl: 5, ab: 1.92, tempo: 4.3, r: 0.3, ankunft: 1.42, dauer: 0.26 },
  { zahl: 5, ab: 2.68, tempo: 3.8, r: 0.27, ankunft: 1.66, dauer: 0.3 },
]
const TROPFEN = BAHNEN.flatMap((b, k) =>
  Array.from({ length: b.zahl }, (_, j) => {
    const i = k * 7 + j
    return {
      bahn: b.ab,
      tempo: b.tempo,
      winkel: (j / b.zahl) * Math.PI * 2 + k * 0.9 + (zufall(i) - 0.5) * 0.25,
      r: b.r * (0.82 + zufall(i + 40) * 0.36),
      takt: 0.62 + k * 0.05,
      phase: j * 2.4 + k * 1.3,
      schwung: (0.9 / b.zahl) * 2.4,
      geburt: zufall(i + 100) * 0.25 - 0.12,
      // übernächster Nachbar zuerst: So laufen die Arme von verschiedenen Seiten ein
      ankunft: b.ankunft + (((j * 2) % b.zahl) / b.zahl) * b.dauer,
    }
  }),
)
const N = TROPFEN.length
type Tropfen = (typeof TROPFEN)[number]

/** Winkel und Abstand eines Tropfens: mal schneller, mal langsamer auf der Bahn, dann in einer Spirale zur Mitte */
function ort(o: Tropfen, t: number): [number, number] {
  const zug = klemm((t - (o.ankunft - 0.85)) / 0.85)
  const enger = zug * zug * (1.6 - 0.6 * zug)
  const bahn = o.bahn * (1 - enger) * (1 + 0.035 * Math.sin(t * 4 + o.bahn * 2)) * (1.2 - 0.2 * weich(0, 0.7, t))
  return [o.winkel + o.tempo * t + o.schwung * Math.sin(Math.PI * 2 * o.takt * t + o.phase) + 2.2 * zug * zug, bahn]
}

const bogen = new Float32Array(N * 4) // Winkel der Mitte, halbe Länge als Winkel, Abstand am Kopf, Abstand am Schweif
const dicke = new Float32Array(N)
/** Jeder Tropfen ist ein gebogener Strich mit rundem Kopf: schnell = lang und schmal, langsam = rund */
function tropfenSetzen(t: number) {
  TROPFEN.forEach((o, i) => {
    const da = 1 - Math.pow(1 - klemm((t - o.geburt) / 0.45), 3)
    const [w, kopf] = ort(o, t)
    const [w0, schweif] = ort(o, t - 0.15)
    const r0 = o.r * da
    const weite = Math.min(Math.max(0, w - w0) * kopf, r0 * 6.5)
    const spanne = Math.min(2.4, weite / Math.max(0.3, kopf))
    const teil = w > w0 ? spanne / (w - w0) : 0
    const weg = 1 - weich(o.ankunft - 0.02, o.ankunft + 0.16, t)
    bogen.set([w - spanne / 2, spanne / 2, kopf, kopf + (schweif - kopf) * Math.min(1, teil)], i * 4)
    dicke[i] = Math.max(0.0001, r0 * Math.pow(1 + weite / (2.4 * o.r), -0.4) * weg)
  })
}

/** Leicht nachfederndes Ausfahren: 0 → 1 mit etwa fünf Prozent Überschwung */
const feder = (x: number) => (x <= 0 ? 0 : 1 - Math.exp(-6.2 * x) * (Math.cos(6.6 * x) + 0.94 * Math.sin(6.6 * x)))

const strahl = new Float32Array(8 * 4)
function strahlenSetzen(t: number, ruhig: boolean) {
  for (let k = 0; k < 8; k++) {
    const x = t - ZEIT.strahlen - k * ZEIT.abstand
    const atem = ruhig ? 1 : 1 + 0.013 * Math.sin(t * 2.3 + k * 0.785 * 3) * weich(0.6, 1.2, x)
    // Länge Mitte, Länge Seiten, Ablösen vom Rand, Weichheit der Verbindung
    strahl.set([feder(x) * atem, feder(x - 0.1) * (2 - atem), weich(0.2, 0.62, x), 0.3 * (1 - weich(0.12, 0.6, x)) + 0.0005], k * 4)
  }
}

function scheibenradius(t: number) {
  let menge = 0
  for (const o of TROPFEN) menge += weich(o.ankunft - 0.1, o.ankunft + 0.22, t) * o.r * o.r
  const voll = TROPFEN.reduce((s, o) => s + o.r * o.r, 0)
  const r = Math.sqrt(menge / voll)
  // Kleines Durchatmen, bevor die Strahlen kommen
  return r * (1 - 0.055 * Math.exp(-Math.pow((t - ZEIT.strahlen - 0.02) / 0.13, 2)))
}

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
const v3 = (h: string) => `vec3(${rgb(h).map((n) => n.toFixed(4)).join(',')})`
const f = (n: number) => n.toFixed(5)

const ECKEN = `#version 300 es
in vec2 e;void main(){gl_Position=vec4(e,0.,1.);}`

const BILD = `#version 300 es
precision highp float;
uniform vec2 mitte;uniform float r,t,scheibe,licht,schimmer;uniform vec4 bogen[${N}];uniform float dicke[${N}];uniform vec4 strahl[8];uniform float ring[${RINGE.length + 1}];
out vec4 aus;
const vec3 S=${v3(GOLD_S)},G=${v3(GOLD)},L=${v3(GOLD_L)},H=${v3(HELL)};
const vec2 LICHT=vec2(${f(LICHT[0])},${f(LICHT[1])});
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
// Halbe Breite eines Strahls auf Höhe y: schmaler Fuß, breiter Kopf, Spitze (gleiche Kurve wie im Logo)
float breite(float y,float von,float bis,float b,float fuss){float k=bis-1.7*b;
  if(y<k)return b*mix(fuss,1.,clamp((y-von)/(k-von),0.,1.));
  float u=clamp((y-k)/(1.7*b),0.,1.);float s=(1.27-sqrt(max(0.,1.6129-1.08*u)))/.54;return b*(1.-s)*(1.+.64*s);}
float strahlD(vec2 p,float von,float bis,float b,float fuss){float d=(abs(p.x)-breite(p.y,von,bis,b,fuss))*.94;return max(d,max(von-p.y,(p.y-bis)*.7));}
vec2 dreh(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x+s*p.y,-s*p.x+c*p.y);}
struct Buendel{float d;float k;float ton;float da;};
// Nur das nächste der acht Bündel zählt; q: x quer, y nach außen
Buendel buendel(vec2 p){float a=atan(p.x,-p.y);float n=floor(a/.7853982+.5);float w=n*.7853982;vec4 s=strahl[int(mod(n+8.,8.))];
  vec2 q=vec2(dot(p,vec2(cos(w),sin(w))),dot(p,vec2(sin(w),-cos(w))));
  float von=mix(.55,${f(MASS.von)},s.z);
  float bm=mix(.5,${f(MASS.mitte.bis)},s.x),bs=mix(.5,${f(MASS.seite.bis)},s.y);
  float schmal=mix(1.7,1.,min(1.,s.x*1.15));
  float dm=strahlD(q,von,max(bm,von+.05),${f(MASS.mitte.b)}*schmal,${f(MASS.mitte.fuss)});
  float v=q.x<0.?-1.:1.;float ws=v*${f((MASS.seite.grad * Math.PI) / 180)};
  vec2 qs=vec2(q.x*cos(ws)-q.y*sin(ws),q.x*sin(ws)+q.y*cos(ws));
  float ds=strahlD(qs,von,max(bs,von+.05),${f(MASS.seite.b)}*schmal,${f(MASS.seite.fuss)});
  bool m=dm<ds;float aw=m?w:w+ws;float seite=(m?q.x:qs.x)<0.?-1.:1.;
  float quer=cos(aw)*LICHT.x+sin(aw)*LICHT.y,zu=sin(aw)*LICHT.x-cos(aw)*LICHT.y;
  float an=step(.02,s.x);
  return Buendel(mix(9.,smin(dm,ds,.001+s.w*.5),an),s.w,.56+seite*quer*.5+zu*.16,s.z);}
vec3 stufe(float x){return x<.5?mix(S,G,max(0.,x)*2.):mix(G,L,min(1.,x*2.-1.));}
float kante(float d,float w){return 1.-smoothstep(-w,w,d);}
void main(){
  vec2 p=(gl_FragCoord.xy-mitte)/r;p.y=-p.y;float w=.75/r;float len=length(p);
  // Hintergrund: Nacht in Petrol, dann breitet sich das Morgenlicht in Ringen aus
  vec3 c=${v3(NACHT)};
  c=mix(c,${v3('#0e4a50')},kante(len-4.6,w));c=mix(c,${v3('#115a5f')},kante(len-3.3,w));
  c+=vec3(.20,.13,.04)*exp(-len*len*.17)*licht;
  c=mix(c,${v3(ABEND)},kante(len-ring[${RINGE.length}],w));
  ${RINGE.toReversed().map(([farbe], i) => `c=mix(c,${v3(farbe)},kante(len-ring[${RINGE.length - 1 - i}],w));`).join('\n  ')}
  float glut=1.+.32*sin(t*2.3);
  c+=vec3(.30,.17,.05)*glut*exp(-max(0.,len-1.)*1.5)*smoothstep(1.5,2.6,ring[0])*.55;
  // Form
  // Tropfen und Scheibe gehen weich ineinander über; auch die Richtung der Oberfläche (g) wird gemischt, sonst entstehen Falten
  float d=9.,ds=len-scheibe;vec2 g=vec2(0.);float summe=0.;const float K=6.5;
  if(t<${f(ZEIT.strahlen + 0.6)}&&len<4.2){float wp=atan(p.y,p.x);for(int i=0;i<${N};i++){
    vec4 o=bogen[i];if(dicke[i]<.001)continue;
    // Nächste Stelle auf dem Bogen: Winkel begrenzen, Abstand und Dicke dazwischen weich verlaufen lassen
    float u=mod(wp-o.x+3.14159265,6.2831853)-3.14159265;u=clamp(u,-o.y,o.y);
    float s=o.y<1e-4?1.:(u+o.y)/(2.*o.y);float bahn=mix(o.w,o.z,s);
    vec2 n=p-vec2(cos(o.x+u),sin(o.x+u))*bahn;float l=length(n);
    float e=l-dicke[i]*mix(.1,1.,s*(2.-s));
    float g1=exp(-K*max(e,-1.2));summe+=g1;g+=g1*n/max(l,1e-4);}}
  float fest=smoothstep(${f(ZEIT.scheibe + 0.45)},${f(ZEIT.scheibe + 0.8)},t);
  if(scheibe>.02){float g1=exp(-K*max(ds,-1.2));summe+=g1;g+=g1*p/max(len,1e-4);}
  if(summe>1e-6){d=-log(summe)/K;g/=summe;}
  d=mix(d,ds,fest);
  Buendel b=buendel(p);
  // Schatten der Sonne nach links unten
  float steht=smoothstep(${f(ZEIT.strahlen)},${f(ZEIT.strahlen + 0.8)},t);
  if(steht>0.){vec2 o=p-vec2(-.075,.1);float x=min(buendel(o).d,length(o)-scheibe);c=mix(c,c*vec3(.72,.62,.68),kante(x,w)*steht*.75);}
  float form=smin(d,b.d,b.k);
  if(form<w*1.5){
    // Flüssiges Gold: Licht oben rechts, Schatten unten links, in Stufen wie die Scheibe
    if(b.d<d){vec2 q=vec2(dFdx(form),-dFdy(form));g=q/max(length(q),1e-6);}
    float h=smoothstep(0.,.27,-form);float v=dot(g,LICHT)*(1.-h)+h*.3;float q=.045;
    vec3 gold=mix(S,G,smoothstep(-.32-q,-.32+q,v));gold=mix(gold,L,smoothstep(.08-q,.08+q,v));gold=mix(gold,H,smoothstep(.62-q,.62+q,v));
    // Fertige Scheibe
    float fertig=smoothstep(${f(ZEIT.scheibe + 0.3)},${f(ZEIT.scheibe + 0.7)},t);vec2 n=p/max(scheibe,.01);float wn=w/max(scheibe,.01);
    vec3 s=S;s=mix(s,G,kante(length(n-vec2(.03,-.035))-.95,wn));s=mix(s,L,kante(length(n-vec2(.06,-.07))-.82,wn));s=mix(s,mix(L,H,.4),kante(length(n-vec2(.09,-.1))-.58,wn));
    float a=atan(n.y,n.x)+.7592;float glanz=abs(a)<.452?abs(length(n)-.857)-.0325:min(length(n-vec2(.3,-.8)),length(n-vec2(.82,-.26)))-.0325;
    s=mix(s,H,kante(glanz,wn)*fertig);
    float innen=kante(ds,w*2.);gold=mix(gold,s,fertig*innen);
    gold=mix(gold,stufe(b.ton),b.da*(1.-innen)*step(b.d,d));
    // Glühen und wandernder Lichtschimmer
    gold+=vec3(.05,.045,.03)*(glut-1.)*steht;
    float band=dot(p,vec2(.83,-.56))-schimmer;gold=mix(gold,vec3(1.,.985,.93),.62*exp(-band*band*7.));
    c=mix(c,gold,kante(form,w));
  }
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
  aus=vec4(c,1.);
}`

export interface Leinwand {
  width: number
  height: number
  getContext(art: 'webgl2', o?: WebGLContextAttributes): WebGL2RenderingContext | null
}

export type Zeichnung = NonNullable<ReturnType<typeof einrichten>>

/** Richtet die Zeichnung ein. Gibt null zurück, wenn das Gerät das nicht kann. `bild(t)` malt den Stand nach t Sekunden. */
export function einrichten(leinwand: Leinwand, b: number, h: number, dichte: number, festhalten = false) {
  const gl = leinwand.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: festhalten })
  if (!gl) return null
  const teil = (art: number, text: string) => {
    const s = gl.createShader(art)!
    gl.shaderSource(s, text)
    gl.compileShader(s)
    return s
  }
  const prog = gl.createProgram()
  gl.attachShader(prog, teil(gl.VERTEX_SHADER, ECKEN))
  const farbe = teil(gl.FRAGMENT_SHADER, BILD)
  gl.attachShader(prog, farbe)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error('Intro:', gl.getShaderInfoLog(farbe) ?? gl.getProgramInfoLog(prog))
    return null
  }
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(gl.getAttribLocation(prog, 'e'))
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'e'), 2, gl.FLOAT, false, 0, 0)
  const u = Object.fromEntries(['mitte', 'r', 't', 'scheibe', 'licht', 'schimmer', 'bogen', 'dicke', 'strahl', 'ring'].map((n) => [n, gl.getUniformLocation(prog, n)]))
  let ort = lage(b, h)
  const groesse = (nb: number, nh: number, nd: number) => {
    ;[b, h, dichte] = [nb, nh, nd]
    leinwand.width = Math.round(b * dichte)
    leinwand.height = Math.round(h * dichte)
    gl.viewport(0, 0, leinwand.width, leinwand.height)
    ort = lage(b, h)
    gl.uniform2f(u.mitte, ort.x * dichte, leinwand.height - ort.y * dichte)
    gl.uniform1f(u.r, ort.r * dichte)
  }
  groesse(b, h, dichte)
  const ringe = new Float32Array(RINGE.length + 1)
  return {
    groesse,
    bild(t: number, ruhig = false) {
      tropfenSetzen(t)
      strahlenSetzen(t, ruhig)
      const voll = Math.hypot(b, h) / ort.r
      ringe.forEach((_, i) => {
        // außen zuerst, innen zuletzt; jeder Ring federt nicht, er läuft weich aus
        const x = klemm((t - ZEIT.scheibe - 0.2 - (RINGE.length - i) * 0.055) / (i < RINGE.length ? 1.15 : 1.5))
        const aus = 1 - Math.pow(1 - x, 3)
        const puls = ruhig ? 1 : 1 + 0.012 * Math.sin(t * 2.3 - i * 0.7) * weich(ZEIT.steht - 0.3, ZEIT.steht + 0.4, t)
        ringe[i] = x <= 0 ? -1 : (i < RINGE.length ? RINGE[i][1] : voll) * aus * puls
      })
      gl.uniform1f(u.t, t)
      gl.uniform1f(u.scheibe, scheibenradius(t))
      gl.uniform1f(u.licht, weich(0, 0.5, t))
      // Der Schimmer zieht kurz nach dem Aufstehen einmal darüber und kommt später leise wieder
      const s = ruhig ? -9 : ((t - ZEIT.steht - 0.05) % 3.4) / 0.95
      gl.uniform1f(u.schimmer, t < ZEIT.steht + 0.05 ? -9 : -2.8 + 5.6 * Math.min(s, 1.6))
      gl.uniform4fv(u.bogen, bogen)
      gl.uniform1fv(u.dicke, dicke)
      gl.uniform4fv(u.strahl, strahl)
      gl.uniform1fv(u.ring, ringe)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
