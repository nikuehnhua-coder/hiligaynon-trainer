// Eine kurze Hupe beim Antippen eines Fahrzeugs. Der Stau selbst ist immer still. Im Browser erzeugt, ohne Tondatei.
let ctx: AudioContext | null = null
export function hupen(tief: boolean) {
  try {
    ctx ??= new AudioContext()
    if (ctx.state !== 'running') void ctx.resume().catch(() => {})
    const c = ctx
    const laut = c.createGain()
    const filter = c.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 1800
    laut.connect(filter).connect(c.destination)
    laut.gain.setValueAtTime(0.0001, c.currentTime)
    for (const [an, aus] of [[0, 0.09], [0.15, 0.36]]) {
      laut.gain.setTargetAtTime(0.045, c.currentTime + an, 0.008)
      laut.gain.setTargetAtTime(0.0001, c.currentTime + aus, 0.015)
    }
    for (const f of tief ? [220, 277] : [392, 494]) {
      const o = c.createOscillator()
      o.type = 'square'
      o.frequency.value = f
      o.connect(laut)
      o.start()
      o.stop(c.currentTime + 0.5)
    }
  } catch { /* ohne Ton geht es auch */ }
}
