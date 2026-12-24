// Erster Teil des Intros: Goldene Ströme schießen dicht an der Kamera vorbei ins Bild und ziehen als Korkenzieher in die Tiefe, bis sie
// weit weg in der Bildmitte zu einem glühenden Kern verschmelzen. Echte räumliche Schläuche mit Perspektive: Vordere verdecken hintere.
// Einheiten: Die Kamera steht bei 0 und schaut nach +z. Auf dem Schirm ist ein Punkt (x, y, z) bei (x, y) · WEITE / z Scheibenradien.
import { GOLD, GOLD_L, HELL, LICHT } from './sonnenform.ts'

export type Art = 'ruhig' | 'kraft'
const WEITE = 7
const LAENGS = 110
const QUER = 26

interface Strom {
  an: number // wann die Spitze an der Kamera vorbeizieht
  winkel: number // von welcher Seite er kommt
  bahn: number // Abstand von der Achse
  dick: number
  lang: number // Länge als Zeit
}
interface Zug {
  tiefe: number // wie schnell es in die Ferne geht
  drehung: number // wie schnell es kreist
  stroeme: Strom[]
}
const G = Math.PI / 180
// Bewusst von Hand gesetzt: ungleiche Abstände, Seiten im Wechsel, ein paar Hauptströme und ein paar schmalere
const ZUEGE: Record<Art, Zug> = {
  ruhig: {
    tiefe: 2.7,
    drehung: 4.4,
    stroeme: [
      { an: -0.78, winkel: 110, bahn: 1.08, dick: 0.36, lang: 0.78 },
      { an: -0.56, winkel: 315, bahn: 1.0, dick: 0.25, lang: 0.62 },
      { an: -0.37, winkel: 60, bahn: 1.12, dick: 0.32, lang: 0.62 },
      { an: -0.24, winkel: 235, bahn: 0.98, dick: 0.24, lang: 0.56 },
      { an: -0.11, winkel: 350, bahn: 1.08, dick: 0.31, lang: 0.56 },
      { an: 0.02, winkel: 130, bahn: 1.0, dick: 0.25, lang: 0.5 },
      { an: 0.14, winkel: 265, bahn: 1.08, dick: 0.29, lang: 0.46 },
      { an: 0.25, winkel: 30, bahn: 1.0, dick: 0.24, lang: 0.4 },
    ],
  },
  kraft: {
    tiefe: 2.95,
    drehung: 5.0,
    stroeme: [
      { an: -0.87, winkel: 96, bahn: 1.2, dick: 0.58, lang: 0.88 },
      { an: -0.6, winkel: 315, bahn: 1.04, dick: 0.33, lang: 0.64 },
      { an: -0.45, winkel: 50, bahn: 1.24, dick: 0.5, lang: 0.66 },
      { an: -0.3, winkel: 215, bahn: 1.0, dick: 0.3, lang: 0.56 },
      { an: -0.19, winkel: 300, bahn: 1.2, dick: 0.46, lang: 0.58 },
      { an: -0.08, winkel: 100, bahn: 1.02, dick: 0.31, lang: 0.5 },
      { an: 0.04, winkel: 20, bahn: 1.16, dick: 0.42, lang: 0.5 },
      { an: 0.14, winkel: 190, bahn: 1.0, dick: 0.3, lang: 0.42 },
      { an: 0.24, winkel: 280, bahn: 1.08, dick: 0.34, lang: 0.38 },
    ],
  },
}
/** So viel früher als bei der alten Fassung geht es los */
export const VORLAUF = 0.34
/** Von der Kamera bis zum Kern */
const REISE = 1.12
/** Wann der n-te Strom im Kern ankommt und wie viel Gold er mitbringt */
export const ankuenfte = (art: Art) => ZUEGE[art].stroeme.map((s) => ({ an: s.an + REISE, menge: s.dick * s.dick }))

const v3 = (h: string) => `vec3(${[1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(4)).join(',')})`
const f = (n: number) => n.toFixed(5)

const ecken = (z: Zug) => `#version 300 es
precision highp float;
layout(location=0) in vec2 e; // e.x: 0 Spitze (fern) … 1 Ende (nah), e.y: rundherum
uniform vec4 strom[${z.stroeme.length}];uniform float lang[${z.stroeme.length}];
uniform float t;uniform vec4 lage; // Mitte und Scheibenradius im Bild, Seitenverhältnis des Strudels
uniform vec2 bild;
out vec3 n;out vec3 ort;out float laengs;out float rund;
vec3 bahn(float q,vec4 s){
  float tief=.55*exp(${f(z.tiefe)}*q);
  float a=s.y+${f(z.drehung)}*q;
  return vec3(cos(a)*s.z,sin(a)*s.z,tief);
}
void main(){
  vec4 s=strom[gl_InstanceID];float L=lang[gl_InstanceID];
  float q=t-s.x-e.x*L;
  vec3 m=bahn(q,s),v=bahn(q+.004,s)-bahn(q-.004,s);float weg=length(v)/.008;vec3 T=v/max(length(v),1e-6);
  // Tropfenform: runde Spitze, dann ein schwerer Bauch, der zum nahen Ende hin dicker wird; leichte Wellen laufen hindurch
  float x=e.x,kopf=min(1.,x/.16),ende=min(1.,(1.-x)/.24);
  float rk=sqrt(max(0.,1.-(1.-kopf)*(1.-kopf))),re=sqrt(max(0.,1.-(1.-ende)*(1.-ende)));
  float welle=1.+.1*sin(x*9.+s.y*3.-t*5.)+.05*sin(x*17.+t*7.+s.y);
  float d=s.w*(.6+.42*x)*rk*re*welle;
  // Querschnitt
  vec3 aussen=normalize(vec3(m.xy,0.));vec3 N=normalize(aussen-T*dot(aussen,T));vec3 B=cross(T,N);
  float w=e.y*6.2831853;vec3 richtung=N*cos(w)+B*sin(w);
  // Neigung der Oberfläche an Spitze und Ende, sonst wirken die Kappen flach
  float dx=x<.5?.0006:-.0006;float k2=min(1.,(x+dx)/.16),e2=min(1.,(1.-x-dx)/.24);
  float d2=s.w*(.6+.42*(x+dx))*sqrt(max(0.,1.-(1.-k2)*(1.-k2)))*sqrt(max(0.,1.-(1.-e2)*(1.-e2)))*welle;
  float steigung=(d2-d)/(dx*L*weg); // nach hinten (zur Kamera) wachsend
  n=normalize(richtung+T*clamp(steigung,-30.,30.));
  if(e.x<.002)n=T;if(e.x>.998)n=-T; // genau an den Enden hat die Fläche keine Seiten mehr
  ort=m+richtung*d;laengs=x;rund=e.y;
  vec2 p=ort.xy*${f(WEITE)}*lage.z; // Bildpunkte bei Tiefe 1
  vec2 mitte=vec2(lage.x,lage.y)*2./bild-1.;
  gl_Position=vec4(mitte*ort.z+vec2(p.x,-p.y)*2./bild,ort.z-.5,ort.z);
}`

const farben = `#version 300 es
precision highp float;
in vec3 n;in vec3 ort;in float laengs;in float rund;
uniform float t,scheibe,glut;
out vec4 aus;
const vec3 S=${v3('#c97f2f')},G=${v3(GOLD)},L=${v3(GOLD_L)},H=${v3(HELL)},TIEF=${v3('#7d3a17')};
void main(){
  vec3 N=normalize(n),blick=normalize(ort);
  float ab=length(ort.xy)*${f(WEITE)}/ort.z; // Abstand zur Bildmitte in Scheibenradien
  float fern=smoothstep(2.,14.,ort.z);
  // Licht von oben rechts und etwas von der Kamera her, in weichen Stufen wie bei der Scheibe
  float v=dot(N,normalize(vec3(${f(LICHT[0])},${f(LICHT[1])},-.45)));
  float q=.07+.06*(1.-fern),nah=1.-smoothstep(.8,5.,ort.z);
  // Schlieren laufen mit dem Strom, vorn deutlich, fern kaum noch
  v+=(.05+.17*nah)*sin(rund*18.85+1.5*sin(laengs*7.-t*3.5)+laengs*4.)*smoothstep(0.,.2,laengs)*smoothstep(1.,.75,laengs);
  vec3 c=mix(TIEF,S,smoothstep(-.72-q,-.5+q,v));
  c=mix(c,G,smoothstep(-.2-q,-.1+q,v));c=mix(c,L,smoothstep(.45-q,.5+q,v));
  // Flüssig: Die Umgebung spiegelt sich als dunkles und als helles Band, das mitfließt
  vec3 sp=reflect(blick,N);float h=sp.x*.45-sp.y*.9+.09*sin(laengs*11.-t*6.)*smoothstep(1.,.8,laengs);
  c=mix(c,c*vec3(.8,.62,.42),smoothstep(-.42,-.2,h)*(1.-smoothstep(-.12,.06,h))*.75);
  c=mix(c,H,smoothstep(.74,.8,h)*(1.-smoothstep(.93,.97,h))*(.85-.45*fern));
  // Zum Umriss hin dunkler: So heben sich Ströme voneinander ab
  float rand0=1.-abs(dot(N,blick));c*=mix(vec3(1.),vec3(.62,.42,.3),smoothstep(.62,1.,rand0)*(v<0.?1.:.55));
  // Ganz vorn im Schatten, damit der Blick in die Tiefe geht
  c*=mix(vec3(.9,.74,.5),vec3(1.),smoothstep(.55,2.2,ort.z));
  // Der Kern leuchtet die ihm zugewandten Seiten an
  float zu=max(0.,dot(N,normalize(vec3(-ort.xy,ort.z*.6))));
  c+=vec3(1.,.62,.22)*zu*zu*glut*(.10+.5*exp(-ab*.9));
  // Weit weg wird alles eins mit dem Glühen
  c=mix(c,mix(L,H,.35),smoothstep(1.5,.15,ab)*.8);
  float rand=max(scheibe,.12);
  float zuletzt=smoothstep(1.25,1.6,t);
  aus=vec4(c,1.)*smoothstep(rand*mix(.25,.95,zuletzt),rand*mix(1.05,1.35,zuletzt),ab);
}`

export function stroemeEinrichten(gl: WebGL2RenderingContext, art: Art) {
  const zug = ZUEGE[art]
  const teil = (was: number, text: string) => {
    const s = gl.createShader(was)!
    gl.shaderSource(s, text)
    gl.compileShader(s)
    return s
  }
  const prog = gl.createProgram()
  const [a, b] = [teil(gl.VERTEX_SHADER, ecken(zug)), teil(gl.FRAGMENT_SHADER, farben)]
  gl.attachShader(prog, a)
  gl.attachShader(prog, b)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error('Intro, Ströme:', gl.getShaderInfoLog(a), gl.getShaderInfoLog(b), gl.getProgramInfoLog(prog))
    return null
  }
  const ecke: number[] = []
  const flaeche: number[] = []
  // An den runden Enden dichter, sonst werden sie eckig
  const stelle = (i: number) => {
    const x = i / LAENGS
    return x - 0.152 * Math.sin(Math.PI * 2 * x)
  }
  for (let i = 0; i <= LAENGS; i++) for (let j = 0; j <= QUER; j++) ecke.push(stelle(i), j / QUER)
  for (let i = 0; i < LAENGS; i++)
    for (let j = 0; j < QUER; j++) {
      const p = i * (QUER + 1) + j
      flaeche.push(p, p + 1, p + QUER + 1, p + 1, p + QUER + 2, p + QUER + 1)
    }
  const feld = gl.createVertexArray()
  gl.bindVertexArray(feld)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(ecke), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(flaeche), gl.STATIC_DRAW)
  gl.bindVertexArray(null)
  const u = Object.fromEntries(['strom', 'lang', 't', 'lage', 'bild', 'scheibe', 'glut'].map((n) => [n, gl.getUniformLocation(prog, n)]))
  gl.useProgram(prog)
  gl.uniform4fv(u.strom, zug.stroeme.flatMap((s) => [s.an, s.winkel * G, s.bahn, s.dick]))
  gl.uniform1fv(u.lang, zug.stroeme.map((s) => s.lang))
  const vorbei = Math.max(...zug.stroeme.map((s) => s.an + s.lang)) + REISE + 0.25
  /** Mitte und Radius in Bildpunkten der Leinwand, y von unten */
  return (t: number, mitte: [number, number], r: number, bild: [number, number], scheibe: number, glut: number) => {
    if (t > vorbei) return
    gl.useProgram(prog)
    gl.uniform1f(u.t, t)
    gl.uniform4f(u.lage, mitte[0], mitte[1], r, 1)
    gl.uniform2f(u.bild, ...bild)
    gl.uniform1f(u.scheibe, scheibe)
    gl.uniform1f(u.glut, glut)
    gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.bindVertexArray(feld)
    gl.drawElementsInstanced(gl.TRIANGLES, flaeche.length, gl.UNSIGNED_SHORT, 0, zug.stroeme.length)
    gl.bindVertexArray(null)
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.BLEND)
  }
}
