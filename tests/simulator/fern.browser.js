// Nur im Vorschau-Server „simulator“: holt sich Befehle von tests/simulator/fern.mjs und schickt das Ergebnis zurück.
(async () => {
  const kopf = { 'x-fern': '1' }
  for (;;) {
    try {
      // Nur die App, die gerade zu sehen ist, nimmt Befehle an (Safari und Homescreen-App laufen nebeneinander)
      while (document.hidden) await new Promise((r) => document.addEventListener('visibilitychange', r, { once: true }))
      const ende = new AbortController()
      document.addEventListener('visibilitychange', () => ende.abort(), { once: true, signal: ende.signal })
      const a = await fetch('/__fern/auftrag', { headers: kopf, cache: 'no-store', signal: ende.signal })
      if (a.status !== 200) continue
      let e
      try { e = await new (Object.getPrototypeOf(async () => {}).constructor)(await a.text())() } catch (f) { e = `FEHLER ${f.message}` }
      await fetch('/__fern/ergebnis', { method: 'POST', headers: kopf, body: JSON.stringify(e) ?? 'null' })
    } catch { await new Promise((r) => setTimeout(r, 700)) }
  }
})()
