// Lädt den realistischen Lernstand in die offene App im Simulator (siehe fern.mjs). Vorher die Datei bereitlegen:
//   node -e "import('./tests/daten/lesen.mjs').then(async (m) => (await import('node:fs')).writeFileSync('dist/stand.json', m.lernstandDatei(1).buffer))"
const $ = (s) => document.querySelector(s)
const da = async (s) => {
  for (let i = 0; i < 60 && !$(s); i++) await new Promise((f) => setTimeout(f, 100))
  return $(s)
}
;[...document.querySelectorAll('.tab')].find((t) => t.textContent.includes('Profil')).click()
;(await da('.zahnrad')).click()
const feld = await da('input[type=file]')
const dateien = new DataTransfer()
dateien.items.add(new File([await (await fetch('/stand.json')).text()], 'stand.json', { type: 'application/json' }))
feld.files = dateien.files
feld.dispatchEvent(new Event('change', { bubbles: true }))
return (await da('.meldung'))?.textContent
