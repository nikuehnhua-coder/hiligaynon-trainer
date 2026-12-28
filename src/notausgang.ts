// Kommt die App gar nicht erst hoch (Datei fehlt, kein Netz, Speicher hängt), bleibt niemand vor der Sonne sitzen:
// Nach ein paar Sekunden erscheint ein Knopf zum Neuladen. Bewusst ohne React, denn vielleicht fehlt genau das.
/** Woran man sieht, dass etwas da ist: die App oder eine der Vorschauseiten (?musik, ?schaffnerin) */
const DA = '.app, .hoerprobe, .sch-vorschau'
export function notausgang(ms = 12_000) {
  window.setTimeout(() => {
    if (document.querySelector(`${DA}, .notausgang`)) return
    const deutsch = !navigator.language || navigator.language.startsWith('de')
    const el = document.createElement('div')
    el.className = 'notausgang'
    el.style.cssText = 'position:fixed;inset:auto 0 0;z-index:1001;padding:24px 24px calc(28px + env(safe-area-inset-bottom));text-align:center;font:500 17px/1.4 -apple-system,BlinkMacSystemFont,sans-serif;color:#fdf3dc;background:#0f5257'
    const text = document.createElement('p')
    text.style.margin = '0 0 14px'
    text.textContent = deutsch ? 'Die App lädt gerade nicht. Dein Lernstand ist gespeichert.' : 'The app isn’t loading right now. Your progress is saved.'
    const knopf = document.createElement('button')
    knopf.textContent = deutsch ? 'Neu laden' : 'Reload'
    knopf.style.cssText = 'font:inherit;font-weight:700;color:#0b3f45;background:#f6ecca;border:0;border-radius:14px;padding:13px 28px'
    knopf.onclick = () => location.reload()
    el.append(text, knopf)
    document.body.append(el)
    // Kommt die App doch noch, geht der Hinweis von selbst weg
    const nachsehen = window.setInterval(() => {
      if (!document.querySelector(DA)) return
      window.clearInterval(nachsehen)
      el.remove()
    }, 400)
  }, ms)
}
