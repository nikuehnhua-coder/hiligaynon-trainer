// Wann darf auf der Straße etwas von selbst klingen? Erst nach dem Intro und dem ersten Tipp, nie im Hintergrund, und nicht, wenn sich lange niemand
// rührt. Musik (musik.ts) und Umgebung (umgebung.ts) hören hier zu.
import { nachIntro } from './intro/buehne'
import { audioKontext } from './klang'

/** Rührt sich so lange niemand, hört alles auf und kommt mit dem nächsten Tipp wieder */
const NIEMAND_DA_MS = 5 * 60_000
let introWeg = false
let tippen = false
let niemandDa = false
const horcher = new Set<() => void>()
const sagen = () => { for (const f of horcher) f() }

export const darfKlingen = () => introWeg && !document.hidden && !niemandDa
/** Vor dem ersten Tipp darf ein Browser keinen Ton machen */
export const getippt = () => tippen

let uhr = 0
function tipp() {
  tippen = true
  niemandDa = false
  window.clearTimeout(uhr)
  uhr = window.setTimeout(() => { niemandDa = true; sagen() }, NIEMAND_DA_MS)
  sagen()
}
function gesehen() {
  sagen()
  // Im Hintergrund soll nichts weiterlaufen, auch kein stiller Ton
  if (document.hidden) window.setTimeout(() => { if (document.hidden) void audioKontext(true, false)?.suspend().catch(() => {}) }, 400)
}

let eingerichtet = false
/** Ruft `f` auf, sobald sich etwas geändert haben kann, auch bei jedem Tipp */
export function zuhoeren(f: () => void) {
  horcher.add(f)
  if (eingerichtet) return
  eingerichtet = true
  // iOS lässt Ton nur aus einem fertigen Tipp heraus an, nicht schon beim Aufsetzen des Fingers
  for (const e of ['click', 'touchend', 'keydown']) window.addEventListener(e, tipp, { capture: true, passive: true })
  document.addEventListener('visibilitychange', gesehen)
  nachIntro(() => { introWeg = true; sagen() })
}

/** In Prüfskripten bleiben Musik und Umgebung aus, außer in ihren eigenen (tests/stumm.mjs) */
export const abgeschaltet = () => { try { return localStorage.getItem('ohne-musik') === '1' } catch { return false } }
