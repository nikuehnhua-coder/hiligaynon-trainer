// Die Bewegung der Schaffnerin: Jede Haltung ist eine Reihe von Zahlen (Winkel, Blick, Lider, Mund). Beim Wechsel laufen alle Zahlen wie an
// weichen Federn zum neuen Ziel, darum gehen Haltungen ineinander über. Hier steht nur Rechnung, gezeichnet wird in figur.tsx.
import type { HandForm, Punkt } from './glieder'

export type Haltung = 'winken' | 'erklaeren' | 'zeigen' | 'zeigenLinien' | 'zeigenUnten' | 'lachen' | 'jubeln' | 'genervt' | 'ueberrascht' | 'nachdenken' | 'ruhig'
export type Eigenheit = 'faecher' | 'zaehlen' | 'kappe' | 'jeepney' | 'blinzeln'

/** Alle beweglichen Zahlen. Winkel in Grad, 0 = nach rechts, 90 = nach unten */
export interface Stellung {
  lo: number; ll: number; lu: number; lv: number; lh: number // linker Arm: Oberarm Winkel/Länge, Unterarm Winkel/Länge, Hand gegen den Unterarm
  ro: number; rl: number; ru: number; rv: number; rh: number
  kopf: number; dreh: number; nick: number; neig: number // Neigung, Gesicht nach rechts, Gesicht nach unten, Oberkörper
  bx: number; by: number // Blick
  lid: number; unter: number // oberes und unteres Lid
  bl: number; br: number; bli: number; bri: number // Brauen: Höhe links/rechts, inneres Ende links/rechts
  mxl: number; myl: number; mxr: number; myr: number; mo: number; mu: number; mk: number; mz: number; ml: number // Mund: Ecken, Ober- und Unterkante, Rundung, Zähne, Lippe
  faecher: number // Scheine: 1 = locker, größer = aufgefächert
  kappe: number // Kappe schief, in Grad
}
export type Schluessel = keyof Stellung
type Mund = Pick<Stellung, 'mxl' | 'myl' | 'mxr' | 'myr' | 'mo' | 'mu' | 'mk' | 'mz' | 'ml'>

export const SCHULTER = { l: [-28, 95] as Punkt, r: [36, 95] as Punkt }
const m = (mxl: number, myl: number, mxr: number, myr: number, mo: number, mu: number, mk: number, mz: number, ml: number): Mund => ({ mxl, myl, mxr, myr, mo, mu, mk, mz, ml })
export const MUND = {
  laechelt: m(3.5, 29.2, 27.5, 27.4, 33.8, 33.8, 7, 0, 2),
  hoert: m(5, 29.8, 26.5, 28.2, 33, 33, 6, 0, 2),
  lacht: m(2.5, 28, 29, 25.8, 30.6, 43.5, 5.5, 4.4, 1.8),
  gross: m(1, 27, 31, 24.6, 30, 48.5, 5, 5.2, 1.8),
  schief: m(6, 32.4, 26.5, 28.8, 30.8, 30.8, 6, 0, 2),
  o: m(10, 32.4, 22, 31.8, 25.5, 41, 0, 0, 2.2),
  spitz: m(8.5, 31.4, 23.5, 30, 32.2, 32.2, 4, 0, 2.4),
}

const grad = (r: number) => (r * 180) / Math.PI
/** in den Bereich ab `von` holen, damit Wege nie durch den Körper oder rückwärts herum führen */
const ab = (w: number, von: number) => ((((w - von) % 360) + 360) % 360) + von

interface Glied { b: Punkt; c: Punkt; hand: HandForm; w: number; redet?: number }
interface Bild { l: Glied; r: Glied; kopf?: number; dreh?: number; nick?: number; neig?: number; blick?: Punkt; lid?: number; unter?: number; brauen?: [number, number, number, number]; mund: keyof typeof MUND; faecher?: number; kappe?: number; /** Wohin sie zurückfällt, wenn sie fertig geredet hat */ danach?: Haltung; winkt?: boolean }

const HUEFTE: Glied = { b: [-85, 141], c: [-58, 171], hand: 'huefte', w: 112 }
const GELD: Glied = { b: [80, 138], c: [88, 92], hand: 'geld', w: 6 }
const BILDER: Record<Haltung, Bild> = {
  ruhig: { l: HUEFTE, r: GELD, kopf: 3, dreh: 1, lid: 8.2, unter: 5.4, brauen: [-1, -1, 0, 0], mund: 'hoert' },
  winken: { l: { b: [-90, 112], c: [-94, 52], hand: 'offenL', w: -8 }, r: { b: [80, 146], c: [60, 116], hand: 'geld', w: 8 }, kopf: -4, dreh: 1.5, lid: 8, unter: 5, brauen: [-3, -3, 0, 0], mund: 'lacht', winkt: true, danach: 'ruhig' },
  erklaeren: { l: { b: [-82, 144], c: [-98, 102], hand: 'offenL', w: -30, redet: 1 }, r: GELD, kopf: 3, dreh: 2, lid: 8.2, unter: 5.4, brauen: [-1, -4, 0, 0], mund: 'laechelt' },
  zeigen: { l: HUEFTE, r: { b: [88, 112], c: [92, 54], hand: 'zeigt', w: 7 }, kopf: -6, dreh: 3, nick: -4, neig: 1, blick: [2.6, -3], lid: 9, unter: 6, brauen: [-4, -5, 0, 0], mund: 'lacht' },
  zeigenLinien: { l: { b: [-86, 116], c: [-84, 58], hand: 'zeigtL', w: 4, redet: 0.5 }, r: { b: [80, 146], c: [72, 104], hand: 'geld', w: 4 }, kopf: 4, dreh: -1, nick: -4, neig: -1, blick: [-1.6, -3.2], lid: 9, unter: 6, brauen: [-4, -4, 0, 0], mund: 'laechelt' },
  zeigenUnten: { l: HUEFTE, r: { b: [90, 134], c: [97, 172], hand: 'zeigt', w: 158 }, kopf: 6, dreh: 3, nick: 4, neig: 1.5, blick: [2.4, 2.6], lid: 7.2, unter: 6, brauen: [0, -2, 0, 0], mund: 'laechelt' },
  lachen: { l: { b: [-80, 148], c: [-34, 158], hand: 'flach', w: 80 }, r: GELD, kopf: 7, nick: -1.5, neig: -1.5, lid: 7.6, unter: -8, brauen: [-3, -3, 0, 0], mund: 'gross', danach: 'ruhig' },
  jubeln: { l: { b: [-84, 70], c: [-88, 14], hand: 'faustL', w: -4 }, r: { b: [88, 72], c: [92, 18], hand: 'geld', w: 2 }, kopf: -3, nick: -2, lid: 7.6, unter: -8, brauen: [-5, -5, 0, 0], mund: 'gross', faecher: 1.25, danach: 'ruhig' },
  genervt: { l: { b: [-88, 138], c: [-100, 90], hand: 'offenL', w: -44, redet: 0.6 }, r: { b: [80, 146], c: [66, 112], hand: 'geld', w: 6 }, kopf: 7, dreh: -1.5, blick: [-3.6, -1.6], lid: 4, unter: 5.4, brauen: [1.500, -5, 1.5, -1], mund: 'schief' },
  ueberrascht: { l: { b: [-82, 140], c: [-68, 84], hand: 'offenL', w: -14 }, r: { b: [82, 136], c: [88, 84], hand: 'geld', w: 8 }, kopf: -3, nick: -1.5, neig: -1, lid: 10.4, unter: 7.6, brauen: [-8, -8, 0, 0], mund: 'o', danach: 'ruhig' },
  nachdenken: { l: { b: [-63, 162], c: [4, 74], hand: 'kinn', w: 6 }, r: { b: [80, 150], c: [44, 138], hand: 'geld', w: 10 }, kopf: 5, dreh: 2, nick: -2, blick: [3, -3.4], lid: 8.4, unter: 6, brauen: [-1, -6, 2, -1], mund: 'spitz' },
}
/** Kleine Eigenheiten, solange sie zuhört: Arme und Blick, die sich dafür kurz ändern */
const NEBENBEI: Record<Exclude<Eigenheit, 'blinzeln'>, Partial<Bild>> = {
  faecher: { r: { b: [80, 140], c: [84, 98], hand: 'geld', w: 0 }, faecher: 1.75, kopf: 7, dreh: 3, nick: 3, blick: [3.2, 3], lid: 6 },
  zaehlen: { l: { b: [-52, 158], c: [18, 138], hand: 'greift', w: 48 }, r: { b: [80, 146], c: [50, 128], hand: 'geld', w: 4 }, faecher: 1.35, kopf: 6, dreh: 2, nick: 4, blick: [2, 3.4], lid: 5.6 },
  kappe: { l: { b: [-90, 78], c: [-54, 6], hand: 'greift', w: 34 }, kopf: 5, nick: 1, lid: 7, kappe: -4 },
  jeepney: { kopf: -4, dreh: 3.2, nick: -3.5, blick: [3.4, -2.8], lid: 8.6, brauen: [-3, -3, 0, 0] },
}

/** Die Haltungen sind für breitere Schultern notiert: Ellbogen und Hände rücken mit an den schmaleren Körper, außer die Hand ist schon davor */
const SCHMAL = 9
function arm(s: Punkt, h: Glied, links: boolean): [number, number, number, number, number] {
  const ran = ([x, y]: Punkt): Punkt => [links ? (x < -40 ? x + SCHMAL : x) : (x > 48 ? x - SCHMAL : x), y]
  const g = { ...h, b: ran(h.b), c: ran(h.c) }
  const o = ab(grad(Math.atan2(g.b[1] - s[1], g.b[0] - s[0])), links ? 0 : -180)
  const u = ab(grad(Math.atan2(g.c[1] - g.b[1], g.c[0] - g.b[0])), links ? -200 : -240)
  return [o, Math.hypot(g.b[0] - s[0], g.b[1] - s[1]), u, Math.hypot(g.c[0] - g.b[0], g.c[1] - g.b[1]), ab(g.w - u - 90, -180)]
}
export interface Ziel { s: Stellung; handL: HandForm; handR: HandForm; redetL: number; redetR: number; winkt: boolean; danach?: Haltung }
/** `nach`: Richtung zu dem, worauf sie zeigt (Grad); nach unten zeigt der Finger wirklich dorthin */
export function zielFuer(h: Haltung, miene?: keyof typeof MUND, nach?: number, neben?: Exclude<Eigenheit, 'blinzeln'>): Ziel {
  const b: Bild = { ...BILDER[h], ...(neben ? NEBENBEI[neben] : null) }
  let r = b.r
  if (h === 'zeigenUnten' && nach !== undefined && !neben) {
    const w = Math.min(100, Math.max(52, nach))
    r = { ...r, w: w + 90, c: [97 + (76 - w) * 0.12, 172 - (76 - w) * 0.15] }
  }
  const [lo, ll, lu, lv, lh] = arm(SCHULTER.l, b.l, true)
  const [ro, rl, ru, rv, rh] = arm(SCHULTER.r, r, false)
  const [bl, br, bli, bri] = b.brauen ?? [0, 0, 0, 0]
  const froh = miene === 'gross' || miene === 'lacht'
  return {
    s: {
      lo, ll, lu, lv, lh, ro, rl, ru, rv, rh, kopf: b.kopf ?? 0, dreh: b.dreh ?? 0, nick: b.nick ?? 0, neig: b.neig ?? 0,
      bx: b.blick?.[0] ?? 0, by: b.blick?.[1] ?? 0, lid: b.lid ?? 8, unter: froh ? 3.4 : (b.unter ?? 6), bl, br, bli, bri, ...MUND[miene ?? b.mund], faecher: b.faecher ?? 1, kappe: b.kappe ?? 0,
    },
    handL: b.l.hand, handR: r.hand, redetL: b.l.redet ?? 0, redetR: b.r.redet ?? 0, winkt: !!b.winkt && !neben, danach: b.danach,
  }
}
export const HALTUNGEN = Object.keys(BILDER) as Haltung[]

// ---------- Reden ----------
interface Laut { ab: number; auf: number; rund: number }
export interface Rede { dauer: number; laute: Laut[]; /** Sätze: Beginn, Länge, Frage, Ausruf */ saetze: { ab: number; bis: number; frage: boolean; ruf: boolean }[] }
const VOKAL: Record<string, [number, number]> = { a: [1, 0], ä: [0.85, 0], e: [0.62, 0], i: [0.4, -0.3], y: [0.4, 0], o: [0.72, 0.8], ö: [0.6, 0.9], u: [0.42, 1], ü: [0.38, 1] }
/** Aus dem Text werden Mundbewegungen: je Silbe einmal auf, runde Laute rund, an Satzzeichen eine Pause */
export function redeAus(text: string): Rede {
  const laute: Laut[] = []
  const saetze: Rede['saetze'] = []
  let [t, von, vorher] = [240, 240, false]
  for (const z of text.toLowerCase()) {
    const v = VOKAL[z]
    if (v && !vorher) laute.push({ ab: t, auf: v[0], rund: v[1] })
    vorher = !!v
    t += /[a-zäöüß’']/.test(z) ? 50 : z === ' ' ? 34 : 0
    if (/[,;:–]/.test(z)) { laute.push({ ab: t, auf: 0, rund: 0 }); t += 170 }
    if (/[.!?]/.test(z)) {
      laute.push({ ab: t, auf: 0, rund: 0 })
      saetze.push({ ab: von, bis: t, frage: z === '?', ruf: z === '!' })
      t += 340
      von = t
    }
  }
  return { dauer: t, laute, saetze }
}

// ---------- Federn ----------
/** [Tempo, Dämpfung] je Zahl: Blick zuerst, dann Gesicht und Kopf, die Arme holen gemütlich auf, die Hand schwingt leicht nach */
const FEDER: Record<Schluessel, [number, number]> = (() => {
  const [armF, handF, kopfF, augeF, mundF]: [number, number][] = [[9.500, 0.86], [10, 0.72], [9, 0.9], [22, 1], [24, 1]]
  return {
    lo: armF, ll: armF, lu: armF, lv: armF, lh: handF, ro: armF, rl: armF, ru: armF, rv: armF, rh: handF, kopf: kopfF, dreh: kopfF, nick: kopfF, neig: [6, 1],
    bx: augeF, by: augeF, lid: augeF, unter: augeF, bl: [16, 0.9], br: [16, 0.9], bli: [16, 0.9], bri: [16, 0.9],
    mxl: mundF, myl: mundF, mxr: mundF, myr: mundF, mo: mundF, mu: mundF, mk: mundF, mz: mundF, ml: mundF, faecher: [9, 0.75], kappe: [12, 0.7],
  }
})()
const ALLE = Object.keys(FEDER) as Schluessel[]

export interface Lage { s: Stellung; zopf: number; /** Lidschlag, 0 offen bis 1 zu */ zu: number; handL: HandForm; handR: HandForm; altL?: HandForm; altR?: HandForm; /** 0 bis 1: neue Hand eingeblendet */ neuL: number; neuR: number }
const HAND_MS = 80

export class Puppe {
  private v = Object.fromEntries(ALLE.map((k) => [k, 0])) as unknown as Stellung
  private s: Stellung
  private zopf = 0
  private zopfV = 0
  private haende: { jetzt: HandForm; alt?: HandForm; seit: number }[]
  private ziel: Ziel
  private grundZiel: Ziel
  private rede: Rede | null = null
  private zeit = 0
  private redeAb = 0
  private naechsterLid = 1400
  private lidAb = -1e4
  private doppelt = false
  private naechstes = 0
  private letzte: Eigenheit | null = null
  private bis = 0
  private zurueck = 0 // so lange bewegt sie sich nach einer Eigenheit noch gemächlich
  private h: Haltung
  private wechsel = 0

  constructor(h: Haltung, private zufall: () => number = Math.random) {
    this.h = h
    this.ziel = this.grundZiel = zielFuer(h)
    this.s = { ...this.ziel.s }
    this.haende = [{ jetzt: this.ziel.handL, seit: -1e4 }, { jetzt: this.ziel.handR, seit: -1e4 }]
  }
  /** Neue Blase: neue Haltung, und sie fängt an zu reden */
  sagen(h: Haltung, text: string | null, miene?: keyof typeof MUND, nach?: number) {
    this.h = h
    this.ziel = this.grundZiel = zielFuer(h, miene, nach)
    this.rede = text ? redeAus(text) : null
    this.redeAb = this.zeit
    this.wechsel = this.zeit
    this.bis = this.zurueck = 0
    this.naechstes = this.zeit + (this.rede?.dauer ?? 0) + 2600 + this.zufall() * 2600
  }
  redet() { return !!this.rede && this.zeit - this.redeAb < this.rede.dauer }
  /** Für die Vorschau: genau diese Eigenheit jetzt */
  zeigen(e: Eigenheit) { this.naechstes = this.zeit; this.wunsch = e }
  private wunsch: Eigenheit | null = null

  private nebenbei() {
    if (this.bis && this.zeit > this.bis) {
      this.bis = 0
      this.zurueck = this.zeit + 1200
      this.ziel = this.grundZiel
      this.naechstes = this.zeit + 3400 + this.zufall() * 4200
    }
    if (this.bis || this.zeit < this.naechstes || this.redet()) return
    // Wer zeigt, zeigt weiter: Dann nur Blicke und die Augen
    const zeigt = this.h.startsWith('zeigen')
    const auswahl: Eigenheit[] = zeigt ? ['blinzeln', 'jeepney'] : ['faecher', 'zaehlen', 'kappe', 'jeepney', 'blinzeln']
    const frei = auswahl.filter((e) => e !== this.letzte)
    const e = this.wunsch ?? frei[Math.floor(this.zufall() * frei.length)]
    this.wunsch = null
    this.letzte = e
    if (e === 'blinzeln') {
      this.lidAb = this.zeit
      this.doppelt = true
      this.naechstes = this.zeit + 3000 + this.zufall() * 3600
      return
    }
    this.ziel = zielFuer(this.h, undefined, undefined, e)
    // Zeigt sie gerade, wandert nur der Blick
    if (zeigt) this.ziel = { ...this.grundZiel, s: { ...this.grundZiel.s, bx: 3.4, by: -2.8, kopf: this.grundZiel.s.kopf - 2 } }
    this.bis = this.zeit + { faecher: 1700, zaehlen: 2500, kappe: 1500, jeepney: 1500 }[e]
  }

  schritt(ms: number) {
    const dt = Math.min(ms, 50)
    this.zeit += dt
    // Fertig geredet: Sie nimmt die Arme herunter und hört zu
    if (this.rede && !this.redet()) {
      this.rede = null
      if (this.grundZiel.danach) {
        this.h = this.grundZiel.danach
        this.ziel = this.grundZiel = zielFuer(this.h)
      } else this.grundZiel = this.ziel = { ...this.grundZiel, s: { ...this.grundZiel.s, ...(this.h === 'nachdenken' || this.h === 'genervt' ? null : MUND[this.h === 'zeigen' ? 'laechelt' : 'hoert']) } }
    }
    this.nebenbei()
    const z: Stellung = { ...this.ziel.s }
    const t = this.zeit - this.redeAb
    if (this.rede) this.reden(z, t)
    else if (this.bis) {
      // Nachzählen: Die Hand geht dreimal kurz über die Scheine
      const u = this.bis - this.zeit
      if (this.letzte === 'zaehlen' && u > 300 && u < 1900) { z.lh += Math.sin((1900 - u) / 85) * 9; z.lv += Math.sin((1900 - u) / 85) * 3 }
    }
    if (this.ziel.winkt && (this.rede ? t < 2300 : false)) z.lu += Math.sin(t / 105) * 13 * Math.min(1, Math.max(0, (t - 260) / 300))

    const n = Math.max(1, Math.round(dt / 8))
    const h = dt / n / 1000
    const kv = this.v.kopf
    for (let i = 0; i < n; i++) {
      for (const k of ALLE) {
        const [tempo, d] = FEDER[k]
        const w = this.bis || this.zurueck > this.zeit ? tempo * 0.72 : tempo
        this.v[k] += (w * w * (z[k] - this.s[k]) - 2 * d * w * this.v[k]) * h
        this.s[k] += this.v[k] * h
      }
      // Der Zopf hängt nach unten und schwingt jeder Kopfbewegung nach
      this.zopfV += (46 * (-this.s.kopf * 0.75 - this.s.dreh * 0.8 - this.zopf) - 3.4 * this.zopfV - (this.v.kopf - kv) * 1.5) * h
      this.zopf += this.zopfV * h
    }
    // Hände blenden unterwegs kurz über, sobald der Arm gut die Hälfte des Wegs hat
    const weit = (a: number, b: number) => Math.abs(a) + Math.abs(b)
    ;([[this.ziel.handL, weit(z.lu - this.s.lu, z.lo - this.s.lo)], [this.ziel.handR, weit(z.ru - this.s.ru, z.ro - this.s.ro)]] as const).forEach(([form, rest], i) => {
      const hd = this.haende[i]
      if (form !== hd.jetzt && this.zeit - hd.seit > HAND_MS && (rest < 60 || this.zeit - this.wechsel > 500)) this.haende[i] = { jetzt: form, alt: hd.jetzt, seit: this.zeit }
    })
    if (this.zeit > this.naechsterLid) {
      this.lidAb = this.zeit
      this.doppelt = false
      this.naechsterLid = this.zeit + 2600 + this.zufall() * 3400
    }
  }

  /** Mund, Brauen, Kopf und Hand gehen mit dem Satz mit */
  private reden(z: Stellung, t: number) {
    const r = this.rede!
    let i = r.laute.length - 1
    while (i >= 0 && r.laute[i].ab > t) i--
    const l = i < 0 ? { ab: 0, auf: 0, rund: 0 } : r.laute[i]
    const breit = z.mu - z.mo > 12 ? 1 : 0 // lacht beim Reden
    const auf = (t - l.ab < 95 ? l.auf : l.auf * 0.25) * (breit ? 1.15 : 1)
    const satz = r.saetze.find((x) => t >= x.ab - 120 && t < x.bis)
    const rund = Math.max(0, l.rund) * auf
    if (this.h === 'ueberrascht' && t < 420) return
    // Der Mund bleibt beim Reden, wo er ist: Die Oberlippe hebt sich kaum, nur der Unterkiefer geht auf und zu
    const ruhe = MUND[this.h === 'genervt' ? 'schief' : 'laechelt']
    const [mx, my] = [(ruhe.mxl + ruhe.mxr) / 2, (ruhe.myl + ruhe.myr) / 2]
    const schmal = (breit ? 1 : 0.92) - rund * 0.36
    const neig = (ruhe.myr - ruhe.myl) * schmal
    z.mxl = mx + (ruhe.mxl - mx) * schmal
    z.mxr = mx + (ruhe.mxr - mx) * schmal
    z.myl = my - neig / 2 + rund * 3
    z.myr = my + neig / 2 + rund * 3
    z.mo = ruhe.mo - auf * 1.8 - rund * 3
    z.mu = ruhe.mo + 0.4 + auf * 11
    z.mk = 6.5 - rund * 5.5
    z.mz = 3.8 * (1 - rund * 0.6)
    z.ml = 2
    if (satz) {
      const u = (t - satz.ab) / Math.max(1, satz.bis - satz.ab)
      const bogen = Math.sin(Math.PI * Math.min(1, Math.max(0, u)))
      const kraft = satz.ruf ? 1.5 : 1
      z.bl -= satz.frage ? 4.500 * u : 2 * bogen * kraft
      z.br -= satz.frage ? 5 * u : 2.400 * bogen * kraft
      // Zu Beginn jedes Satzes ein kleines Nicken, bei Fragen neigt sich der Kopf zum Ende hin
      z.nick += Math.exp(-((t - satz.ab - 240) ** 2) / 26000) * 2.600 * kraft
      z.kopf += satz.frage ? 5 * u : Math.sin(t / 430) * 1.5
      const schlag = Math.sin((t - satz.ab) / 210) * bogen * kraft
      z.lu -= this.ziel.redetL * schlag * 9
      z.lh -= this.ziel.redetL * schlag * 7
      z.ru += (this.h === 'zeigen' || this.h === 'zeigenUnten' ? 3 : 2) * schlag
    }
  }

  /** Was jetzt zu sehen ist */
  lage(): Lage {
    const seit = this.zeit - this.lidAb
    const schlag = (u: number) => (u < 0 || u > 230 ? 0 : u < 75 ? u / 75 : u < 115 ? 1 : 1 - (u - 115) / 115)
    const [l, r] = this.haende
    const ein = (x: { seit: number }) => Math.min(1, Math.max(0, (this.zeit - x.seit) / HAND_MS))
    // Ein Arm, der weit schwingt, kommt dabei dem Betrachter entgegen und wirkt kürzer
    const kurz = (rest: number) => 1 - 0.32 * Math.min(1, Math.abs(rest) / 100)
    const s = { ...this.s }
    s.lv *= kurz(this.ziel.s.lu - s.lu)
    s.rv *= kurz(this.ziel.s.ru - s.ru)
    return { s, zopf: this.zopf, zu: Math.max(schlag(seit), this.doppelt ? schlag(seit - 290) : 0), handL: l.jetzt, handR: r.jetzt, altL: ein(l) < 1 ? l.alt : undefined, altR: ein(r) < 1 ? r.alt : undefined, neuL: ein(l), neuR: ein(r) }
  }
}
/** Stillstehend, ohne Bewegung (Vorschau, „weniger Bewegung“) */
export function stehend(h: Haltung, miene?: keyof typeof MUND, nach?: number): Lage {
  const z = zielFuer(h, miene, nach)
  return { s: z.s, zopf: -z.s.kopf * 0.75 - z.s.dreh * 0.8, zu: 0, handL: z.handL, handR: z.handR, neuL: 1, neuR: 1 }
}
