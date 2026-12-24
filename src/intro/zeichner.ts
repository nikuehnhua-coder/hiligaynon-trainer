// Zeichnet das Intro auf der Grafikkarte: goldene Tropfen verschmelzen zur Scheibe, daraus schießen die acht Strahlenbündel, am Ende wandert
// die Sonne an ihren Platz am Himmel der Szene. Zwei Fassungen: „strudel“ (Tropfen kreisen) und „quelle“ (Tropfen fallen und spritzen auf).
// Läuft in einem eigenen Arbeiter (arbeiter.ts), damit das Laden der App nicht stört. Alle Längen in Scheibenradien, y zeigt nach unten.
import { GOLD, GOLD_L, GOLD_S, HELL, LICHT, MASS } from './sonnenform.ts'

import type { Landeplatz } from './buehne.ts'

export type Fassung = 'strudel' | 'quelle'
/** In der App eingebaut; die andere Fassung ist nur auf der Prüfseite /logo/ zu sehen */
export const FASSUNG: Fassung = 'strudel'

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
/** Ablauf in Sekunden; ab `ende` darf der Übergang beginnen, er dauert `uebergang` */
export const ZEIT = { scheibe: 1.55, strahlen: 1.88, abstand: 0.055, name: 2.5, steht: 2.75, ende: 3.9, uebergang: 1 }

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
  { zahl: 3, ab: 1.12, tempo: 5.0, r: 0.25, ankunft: 1.04, dauer: 0.16 },
  { zahl: 5, ab: 1.92, tempo: 4.3, r: 0.3, ankunft: 1.22, dauer: 0.26 },
  { zahl: 5, ab: 2.68, tempo: 3.8, r: 0.27, ankunft: 1.45, dauer: 0.3 },
]
const TROPFEN = BAHNEN.flatMap((b, k) =>
  Array.from({ length: b.zahl }, (_, j) => {
    const i = k * 7 + j
    return {
      bahn: b.ab,
      tempo: b.tempo,
      winkel: (j / b.zahl) * Math.PI * 2 + k * 0.9 + (zufall(i) - 0.5) * 0.12,
      r: b.r * (0.82 + zufall(i + 40) * 0.36),
      takt: 0.62 + k * 0.05,
      phase: j * 2.4 + k * 1.3,
      schwung: 1.1 / b.zahl,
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

/** Leicht nachfederndes Ausfahren: 0 → 1 mit etwa fünf Prozent Überschwung */
const feder = (x: number) => (x <= 0 ? 0 : 1 - Math.exp(-6.2 * x) * (Math.cos(6.6 * x) + 0.94 * Math.sin(6.6 * x)))
/** Kleines Durchatmen der Scheibe, bevor die Strahlen kommen */
const atemzug = (t: number, tief: number) => 1 - tief * Math.exp(-Math.pow((t - ZEIT.strahlen - 0.02) / 0.13, 2))

/** Stand der Tropfen. strudel: Winkel der Mitte, halbe Länge als Winkel, Abstand am Kopf und am Schweif; quelle: Schweif x/y, Kopf x/y */
const tropfen = new Float32Array(N * 4)
const dicke = new Float32Array(N)
const setzen = (i: number, werte: [number, number, number, number], d: number) => {
  tropfen.set(werte, i * 4)
  dicke[i] = Math.max(0.0001, d)
}
/** Eine Fassung sagt, wo die Tropfen sind, wie groß und wie gequetscht die Scheibe ist und wann welches Bündel ausfährt */
interface Bewegung {
  tropfen(t: number): void
  scheibe(t: number): number
  /** Breite und Höhe der Scheibe, 1 = rund */
  form(t: number): [number, number]
  verzug(k: number): number
}

const strudel: Bewegung = {
  /** Jeder Tropfen ist ein gebogener Strich mit rundem Kopf: schnell = lang und schmal, langsam = rund */
  tropfen(t) {
    TROPFEN.forEach((o, i) => {
      const da = 1 - Math.pow(1 - klemm((t - o.geburt) / 0.45), 3)
      const [w, kopf] = ort(o, t)
      const [w0, schweif] = ort(o, t - 0.15)
      const r0 = o.r * da
      const weite = Math.min(Math.max(0, w - w0) * kopf, r0 * 6.5)
      const spanne = Math.min(2.4, weite / Math.max(0.3, kopf))
      const teil = w > w0 ? spanne / (w - w0) : 0
      const weg = 1 - weich(o.ankunft - 0.02, o.ankunft + 0.16, t)
      setzen(i, [w - spanne / 2, spanne / 2, kopf, kopf + (schweif - kopf) * Math.min(1, teil)], r0 * Math.pow(1 + weite / (2.4 * o.r), -0.4) * weg)
    })
  },
  scheibe(t) {
    let menge = 0
    for (const o of TROPFEN) menge += weich(o.ankunft - 0.1, o.ankunft + 0.22, t) * o.r * o.r
    return Math.sqrt(menge / TROPFEN.reduce((s, o) => s + o.r * o.r, 0)) * atemzug(t, 0.055)
  },
  form: () => [1, 1],
  // Wie ein Fächer: oben zuerst, dann nach beiden Seiten bis unten (wie am Ende einer Lektion)
  verzug: (k) => Math.min(k, 8 - k) * ZEIT.abstand,
}

/** Fünf schwere Tropfen fallen nacheinander in dieselbe Stelle; die Oberfläche schwappt, dann spritzt eine Krone aus acht Tropfen auf */
const FALL = [
  { an: 0.42, r: 0.4, x: 0 },
  { an: 0.7, r: 0.46, x: -0.22 },
  { an: 0.94, r: 0.5, x: 0.2 },
  { an: 1.15, r: 0.52, x: -0.1 },
  { an: 1.33, r: 0.56, x: 0.06 },
]
const KRONE = { ab: 1.46, hoch: 0.24, dauer: 0.74 }
const schwappen = (t: number) => {
  let w = 0
  for (const o of FALL) {
    const x = t - o.an
    if (x > 0) w += 0.2 * Math.exp(-6.5 * x) * Math.sin(17 * x)
  }
  // Vor dem Aufspritzen drückt sich der Tropfen flach zusammen, danach schnellt er zurück
  const x = t - KRONE.ab + 0.13
  return w + (x > 0 ? 0.17 * Math.exp(-7 * x) * Math.sin(15 * x) : 0)
}
const quelle: Bewegung = {
  tropfen(t) {
    FALL.forEach((o, i) => {
      // Freier Fall, aus der Ankunft zurückgerechnet; der Schweif ist die Stelle kurz davor
      const y = (z: number) => -0.55 - 3 * Math.max(0, o.an - z) - 21 * Math.pow(Math.max(0, o.an - z), 2)
      const x = o.x * (1 + 1.5 * Math.max(0, o.an - t))
      const lang = Math.min(1.7, y(t) - y(t - 0.07))
      setzen(i, [x, y(t) - lang, x, y(t)], o.r * (1 - 0.13 * lang) * (1 - weich(o.an, o.an + 0.14, t)))
    })
    for (let k = 0; k < 8; k++) {
      const x = t - KRONE.ab - (k % 2) * 0.05
      // Hinaus, dann zurück bis dorthin, wo gleich der Kopf des Strahls ist: Aus jedem Tropfen wird ein Strahl
      const hinaus = k % 2 ? 1.9 : 2.2
      const weite = (z: number) => 0.55 + hinaus * (1 - Math.pow(1 - klemm(z / KRONE.hoch), 2.2)) - (hinaus - 1.2) * weich(KRONE.hoch * 0.85, KRONE.hoch + 0.34, z)
      const [kopf, schweif] = [weite(x), Math.min(weite(x), Math.max(0.5, weite(x - 0.085)))]
      const w = (k * Math.PI) / 4 + 0.16 * (1 - klemm(x / KRONE.hoch)) * (k % 2 ? 1 : -1)
      const d = 0.27 * weich(0, 0.1, x) * (1 - weich(KRONE.dauer - 0.16, KRONE.dauer + 0.06, x))
      setzen(5 + k, [Math.sin(w) * schweif, -Math.cos(w) * schweif, Math.sin(w) * kopf, -Math.cos(w) * kopf], d)
    }
  },
  scheibe(t) {
    let menge = 0
    for (const o of FALL) menge += weich(o.an - 0.03, o.an + 0.16, t) * o.r * o.r
    const krone = weich(KRONE.ab, KRONE.ab + 0.2, t) * (1 - weich(KRONE.ab + 0.45, KRONE.ab + KRONE.dauer, t))
    return Math.sqrt(menge / FALL.reduce((s, o) => s + o.r * o.r, 0)) * (1 - 0.13 * krone)
  },
  form(t) {
    const w = schwappen(t)
    return [1 + w, 1 - w * 0.9]
  },
  // Erst die vier Hauptrichtungen, dann die vier dazwischen
  verzug: (k) => (k % 2) * 0.17 + 0.05,
}
const BEWEGUNG: Record<Fassung, Bewegung> = { strudel, quelle }

const strahl = new Float32Array(8 * 4)
/** `rein` = 0 ausgefahren, 1 ganz in der Scheibe verschwunden (Übergang in die Szene) */
function strahlenSetzen(b: Bewegung, t: number, ruhig: boolean, rein: number) {
  for (let k = 0; k < 8; k++) {
    const x = t - ZEIT.strahlen - b.verzug(k)
    const atem = ruhig ? 1 : 1 + 0.013 * Math.sin(t * 2.3 + k * 0.785 * 3) * weich(0.6, 1.2, x)
    // Länge Mitte, Länge Seiten, Ablösen vom Rand, Weichheit der Verbindung
    strahl.set([feder(x) * atem * (1 - rein), feder(x - 0.1) * (2 - atem) * (1 - rein), weich(0.2, 0.62, x) * (1 - weich(0, 0.5, rein)), 0.3 * Math.max(1 - weich(0.12, 0.6, x), weich(0, 0.4, rein)) + 0.0005], k * 4)
  }
}

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
const v3 = (h: string) => `vec3(${rgb(h).map((n) => n.toFixed(4)).join(',')})`
const f = (n: number) => n.toFixed(5)

const ECKEN = `#version 300 es
in vec2 e;void main(){gl_Position=vec4(e,0.,1.);}`

const BILD = `#version 300 es
precision highp float;
uniform vec2 mitte,form2;uniform float r,t,scheibe,licht,schimmer,mass,hoehe;uniform bool fall;uniform vec4 bogen[${N}];uniform float dicke[${N}];uniform vec4 strahl[8];uniform float ring[${RINGE.length + 1}];
// Übergang: wie flach die Sonne schon ist, Himmelsring, untere Kante der Deckung, Deckkraft der Sonne
uniform vec4 ueber;uniform vec3 stern,luft[4];uniform vec2 lage;uniform float mond,hof;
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
// Himmel der Szene, gleicher Verlauf wie in himmel.tsx
vec3 himmel(float y){float v=clamp((y-lage.x)/max(1.,lage.y-lage.x),0.,1.);
  return v<.42?mix(luft[0],luft[1],v/.42):v<.76?mix(luft[1],luft[2],(v-.42)/.34):mix(luft[2],luft[3],(v-.76)/.24);}
void main(){
  vec2 p=(gl_FragCoord.xy-mitte)/r;p.y=-p.y;float w=.75/r;float len=length(p),lr=len*mass,wr=w*mass;float oben=hoehe-gl_FragCoord.y;
  // Hintergrund: Nacht in Petrol, dann breitet sich das Morgenlicht in Ringen aus
  vec3 c=${v3(NACHT)};
  c=mix(c,${v3('#0e4a50')},kante(lr-4.6,wr));c=mix(c,${v3('#115a5f')},kante(lr-3.3,wr));
  c+=vec3(.20,.13,.04)*exp(-lr*lr*.17)*licht;
  float R=ring[${RINGE.length}];if(R>0.){c=mix(c,${v3('#a8583a')},.7*(1.-smoothstep(R*.62,R*1.12,lr)));c=mix(c,${v3(ABEND)},1.-smoothstep(R*.4,R*.92,lr));}
  ${RINGE.toReversed().map(([farbe], i) => `c=mix(c,${v3(farbe)},kante(lr-ring[${RINGE.length - 1 - i}],wr));`).join('\n  ')}
  float glut=1.+.32*sin(t*2.3)*(1.-ueber.x);
  c+=vec3(.30,.17,.05)*glut*exp(-max(0.,lr-1.)*1.5)*smoothstep(1.5,2.6,ring[0])*.55;
  // Übergang: Der Himmel der Uhrzeit breitet sich in weichen Ringen von der Sonne aus
  if(ueber.y>0.){vec3 h=himmel(oben),warm=${v3('#ec9d62')};float f=.2+ueber.y*.13;
    c=mix(c,mix(h,warm,.8),1.-smoothstep(-f,f,lr-ueber.y));c=mix(c,mix(h,warm,.42),1.-smoothstep(-f,f,lr-ueber.y*.74));c=mix(c,h,1.-smoothstep(-f,f,lr-ueber.y*.48));
    float a=len/hof;c=mix(c,stern,ueber.x*(a<.35?mix(.75,.28,a/.35):mix(.28,0.,clamp((a-.35)/.65,0.,1.))));}
  // Form
  // Tropfen und Scheibe gehen weich ineinander über; auch die Richtung der Oberfläche (g) wird gemischt, sonst entstehen Falten
  float d=9.,ds=(length(p/form2)-scheibe)*min(form2.x,form2.y);vec2 g=vec2(0.);float summe=0.;const float K=9.;
  if(t<${f(ZEIT.strahlen + 0.6)}&&(fall||len<4.2)){float wp=atan(p.y,p.x);for(int i=0;i<${N};i++){
    vec4 o=bogen[i];if(dicke[i]<.001)continue;
    if(fall){vec2 ba=o.zw-o.xy;float s=dot(ba,ba)<1e-5?1.:clamp(dot(p-o.xy,ba)/dot(ba,ba),0.,1.);vec2 n=p-o.xy-ba*s;float l=length(n);
      float g1=exp(-K*max(l-dicke[i]*mix(.12,1.,s*(2.-s)),-1.2));summe+=g1;g+=g1*n/max(l,1e-4);continue;}
    // Nächste Stelle auf dem Bogen: Winkel begrenzen, Abstand und Dicke dazwischen weich verlaufen lassen
    float u=mod(wp-o.x+3.14159265,6.2831853)-3.14159265;u=clamp(u,-o.y,o.y);
    float s=o.y<1e-4?1.:(u+o.y)/(2.*o.y);float bahn=mix(o.w,o.z,s);
    vec2 n=p-vec2(cos(o.x+u),sin(o.x+u))*bahn;float l=length(n);
    float e=l-dicke[i]*mix(.1,1.,s*(2.-s));
    float g1=exp(-K*max(e,-1.2));summe+=g1;g+=g1*n/max(l,1e-4);}}
  float fest=smoothstep(${f(ZEIT.scheibe + 0.6)},${f(ZEIT.scheibe + 0.92)},t);
  if(scheibe>.02){float g1=exp(-K*max(ds,-1.2));summe+=g1;g+=g1*p/max(len,1e-4);}
  if(summe>1e-6){d=-log(summe)/K;g/=summe;}
  d=mix(d,ds,fest);
  Buendel b=buendel(p);
  // Schatten der Sonne nach links unten
  float steht=smoothstep(${f(ZEIT.strahlen)},${f(ZEIT.strahlen + 0.8)},t)*(1.-ueber.x);float da=0.;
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
    // Ankunft: gleiche Farbe wie Sonne oder Mond der Szene, beim Mond kommen die Krater dazu
    vec3 ziel=stern;if(mond>.5){float x=min(min(length(p*.86-vec2(-.24,-.2))-.17,length(p*.86-vec2(.3,.12))-.22),length(p*.86-vec2(-.1,.4))-.12);ziel=mix(ziel,mix(stern,luft[1],.32),kante(x,w));}
    gold=mix(gold,ziel,ueber.x);
    da=kante(form,w);c=mix(c,gold,da);
  }
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
  // Von unten nach oben wird die App frei; die Sonne bleibt deckend, bis sie am Platz ist
  float deckt=mix(1.-smoothstep(ueber.z,ueber.z+.34,oben/hoehe),1.,da);deckt=mix(deckt,min(deckt,ueber.w),da);
  aus=vec4(c*deckt,deckt);
}`

export interface Leinwand {
  width: number
  height: number
  getContext(art: 'webgl2', o?: WebGLContextAttributes): WebGL2RenderingContext | null
}

export type Zeichnung = NonNullable<ReturnType<typeof einrichten>>

/** Richtet die Zeichnung ein. Gibt null zurück, wenn das Gerät das nicht kann. `bild(t)` malt den Stand nach t Sekunden. */
export function einrichten(leinwand: Leinwand, b: number, h: number, dichte: number, { festhalten = false, fassung = FASSUNG }: { festhalten?: boolean; fassung?: Fassung } = {}) {
  const bewegung = BEWEGUNG[fassung]
  const gl = leinwand.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: festhalten })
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
  const u = Object.fromEntries(['mitte', 'r', 't', 'scheibe', 'licht', 'schimmer', 'bogen', 'dicke', 'strahl', 'ring', 'form2', 'mass', 'hoehe', 'fall', 'ueber', 'stern', 'luft', 'lage', 'mond', 'hof'].map((n) => [n, gl.getUniformLocation(prog, n)]))
  let ort = lage(b, h)
  let ziel: Landeplatz | null = null
  const groesse = (nb: number, nh: number, nd: number) => {
    ;[b, h, dichte] = [nb, nh, nd]
    leinwand.width = Math.round(b * dichte)
    leinwand.height = Math.round(h * dichte)
    gl.viewport(0, 0, leinwand.width, leinwand.height)
    ort = lage(b, h)
    gl.uniform1f(u.hoehe, leinwand.height)
    zielen(ziel)
  }
  /** Wohin die Sonne im Übergang wandert; ohne Ziel (keine Szene) bleibt sie stehen und löst sich auf */
  const zielen = (z: Landeplatz | null) => {
    ziel = z
    if (!z) return
    gl.uniform3fv(u.stern, rgb(z.farbe))
    gl.uniform3fv(u.luft, z.himmel.flatMap(rgb))
    gl.uniform2f(u.lage, z.oben * dichte, z.horizont * dichte)
    gl.uniform1f(u.mond, z.mond ? 1 : 0)
    gl.uniform1f(u.hof, z.mond ? 3.4 / 0.86 : 5.4)
  }
  groesse(b, h, dichte)
  gl.uniform1i(u.fall, fassung === 'quelle' ? 1 : 0)
  const ringe = new Float32Array(RINGE.length + 1)
  return {
    groesse,
    zielen,
    /** Malt den Stand nach t Sekunden; `ueber` = Fortschritt des Übergangs in die Szene von 0 bis 1 */
    bild(t: number, ruhig = false, ueber = 0) {
      // Sonne: steigt zuerst, zieht dann zur Seite; Strahlen ziehen sich unterwegs in die Scheibe zurück
      const reise = ziel ? { x: weich(0.05, 0.68, ueber), y: weich(0, 0.63, ueber), r: weich(0, 0.65, ueber) } : { x: 0, y: 0, r: 0 }
      const r = ort.r * Math.pow(ziel ? ziel.r / ort.r : 1, reise.r)
      const [x, y] = ziel ? [ort.x + (ziel.x - ort.x) * reise.x, ort.y + (ziel.y - ort.y) * reise.y] : [ort.x, ort.y]
      gl.uniform2f(u.mitte, x * dichte, leinwand.height - y * dichte)
      gl.uniform1f(u.r, r * dichte)
      gl.uniform1f(u.mass, r / ort.r)
      const voll = Math.hypot(b, h) / ort.r
      const auf = weich(-0.06, 0.94, ueber)
      gl.uniform4f(u.ueber, ziel ? weich(0.26, 0.64, ueber) : 0, ziel ? weich(-0.1, 0.95, ueber) * voll * 2.7 - voll * 2.7 * weich(-0.1, 0.95, 0) : 0, ueber > 0 ? 1.02 - 1.4 * auf : 2, ziel ? 1 - weich(0.62, 0.84, ueber) : 1 - weich(0.3, 0.9, ueber))
      bewegung.tropfen(t)
      strahlenSetzen(bewegung, t, ruhig, ziel ? weich(0, 0.5, ueber) : 0)
      gl.uniform2f(u.form2, ...bewegung.form(t))
      ringe.forEach((_, i) => {
        // außen zuerst, innen zuletzt; jeder Ring federt nicht, er läuft weich aus
        const x = klemm((t - ZEIT.scheibe - (i < RINGE.length ? 0.3 + (RINGE.length - i) * 0.055 : 0)) / (i < RINGE.length ? 1.1 : 0.95))
        const aus = i < RINGE.length ? 1 - Math.pow(1 - x, 3) : weich(-0.15, 1, x) * 1.9 - weich(-0.15, 1, 0) * 1.9
        const puls = ruhig ? 1 : 1 + 0.012 * Math.sin(t * 2.3 - i * 0.7) * weich(ZEIT.steht - 0.3, ZEIT.steht + 0.4, t)
        ringe[i] = x <= 0 ? -1 : (i < RINGE.length ? RINGE[i][1] : voll) * aus * puls
      })
      gl.uniform1f(u.t, t)
      gl.uniform1f(u.scheibe, bewegung.scheibe(t))
      gl.uniform1f(u.licht, weich(0, 0.5, t))
      // Der Schimmer zieht kurz nach dem Aufstehen einmal darüber und kommt später leise wieder
      const s = ruhig || ueber > 0 ? -9 : ((t - ZEIT.steht + 0.1) % 3.4) / 0.95
      gl.uniform1f(u.schimmer, t < ZEIT.steht - 0.1 ? -9 : -2.8 + 5.6 * Math.min(s, 1.6))
      gl.uniform4fv(u.bogen, tropfen)
      gl.uniform1fv(u.dicke, dicke)
      gl.uniform4fv(u.strahl, strahl)
      gl.uniform1fv(u.ring, ringe)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
