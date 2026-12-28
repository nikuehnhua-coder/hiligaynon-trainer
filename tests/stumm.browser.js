// Läuft in der Seite, bevor die App startet: Alles, was klingen würde, endet in einem stummen Regler. Die App merkt davon
// nichts (Quellen starten und enden wie sonst). Ausgelöste Töne zählt `window.tonAusgeloest`: { klang, aufnahme, sprache }.
(() => {
  if (window.tonAusgeloest) return
  const zahl = (window.tonAusgeloest = { klang: 0, aufnahme: 0, sprache: 0 })
  const Knoten = window.AudioNode
  if (Knoten) {
    const verbinde = Knoten.prototype.connect
    const stumm = new WeakMap()
    Knoten.prototype.connect = function (ziel, ...rest) {
      if (!(ziel instanceof AudioDestinationNode) || (window.OfflineAudioContext && ziel.context instanceof OfflineAudioContext)) return verbinde.call(this, ziel, ...rest)
      let regler = stumm.get(ziel)
      if (!regler) {
        regler = ziel.context.createGain()
        regler.gain.value = 0
        verbinde.call(regler, ziel)
        stumm.set(ziel, regler)
      }
      verbinde.call(this, regler)
      return ziel
    }
    for (const [art, name] of [[window.OscillatorNode, 'klang'], [window.AudioBufferSourceNode, 'aufnahme']]) {
      if (!art) continue
      const start = art.prototype.start
      art.prototype.start = function (...a) {
        zahl[name]++
        return start.apply(this, a)
      }
    }
  }
  // Test-Chromium kann kein AAC und bekäme die Klänge nie zu fassen: Dort gibt es stattdessen eine Sekunde Stille. Nicht, wenn Musik geprüft oder gemessen wird
  const Offline = window.OfflineAudioContext
  if (Offline) {
    const entpacke = Offline.prototype.decodeAudioData
    Offline.prototype.decodeAudioData = async function (daten) {
      try { return await entpacke.call(this, daten) } catch (e) {
        if (!window.ersatzton && localStorage.getItem('ohne-musik') !== '1') throw e
        return this.createBuffer(2, 24_000, 24_000)
      }
    }
  }
  const Medium = window.HTMLMediaElement
  if (Medium) {
    const spiele = Medium.prototype.play
    Medium.prototype.play = function () {
      zahl.aufnahme++
      this.muted = true
      return spiele.call(this)
    }
    // <audio autoplay> geht nicht über play()
    document.addEventListener('play', (e) => { e.target.muted = true }, true)
    document.addEventListener('volumechange', (e) => { if (!e.target.muted) e.target.muted = true }, true)
  }
  if (window.speechSynthesis) {
    const Stimme = Object.getPrototypeOf(window.speechSynthesis)
    Stimme.speak = (text) => {
      zahl.sprache++
      setTimeout(() => text.dispatchEvent(new Event('end')), 0)
    }
  }
})()
