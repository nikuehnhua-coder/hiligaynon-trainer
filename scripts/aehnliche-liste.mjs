// Schreibt AEHNLICHE-WOERTER.md: alle Grenzfälle zum Durchgehen mit einer Muttersprachlerin, Unsicheres zuerst.
//   node scripts/aehnliche-liste.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const wurzel = new URL('../', import.meta.url).pathname
const lies = (p) => JSON.parse(readFileSync(join(wurzel, 'data', p), 'utf8'))
const woerter = new Map(
  readdirSync(join(wurzel, 'data')).filter((f) => f.endsWith('.json')).flatMap(lies).map((w) => [w.id, w]),
)
const gruppen = lies('aehnlich/gruppen.json')
const saetze = readdirSync(join(wurzel, 'data/saetze')).filter((f) => f.startsWith('linie')).flatMap((f) => lies(`saetze/${f}`))
const WERTUNG = {
  gleich: 'beide zählen als richtig',
  nah: 'das andere zählt als „fast richtig“',
  verschieden: 'nicht austauschbar',
}
const zeile = (g) => {
  const w = g.woerter.map((id) => woerter.get(id))
  const beispiel = saetze.find((s) => g.woerter.some((id) => s.woerter.includes(id)))
  return [
    `- [ ] **${w.map((x) => x.hil).join(' / ')}** – ${w.map((x) => `${x.hil}: ${x.de}`).join(' · ')}  `,
    `  ${g.de}  `,
    ...(g.frage ? [`  **Frage:** ${g.frage}  `] : []),
    ...(beispiel ? [`  Beispiel: *${beispiel.hil}* (${beispiel.de})  `] : []),
    `  In der App: ${WERTUNG[g.art]}`,
  ].join('\n')
}
const offen = gruppen.filter((g) => !g.muttersprachler_geprueft)
const teile = [
  ['1. Offene Fragen', 'Hier hilft eine Antwort am meisten.', offen.filter((g) => g.frage)],
  ['2. Unsicher', 'Der Unterschied ist aus den Quellen nur teilweise belegt.', offen.filter((g) => !g.frage && g.vertrauen === 'niedrig')],
  ['3. Durch das Wörterbuch belegt', 'Nur überfliegen, ob etwas komisch klingt.', offen.filter((g) => !g.frage && g.vertrauen !== 'niedrig')],
  ['4. Schon bestätigt', '', gruppen.filter((g) => g.muttersprachler_geprueft)],
].filter(([, , l]) => l.length)
writeFileSync(
  join(wurzel, 'AEHNLICHE-WOERTER.md'),
  `# Ähnliche Wörter: Grenzfälle zum Durchgehen

${gruppen.length} Gruppen. Dieselben Fälle stehen im Prüfmodus (Link mit \`?review\`) ganz oben unter „Similar words“;
dort getippte Antworten lassen sich direkt einlesen. Leitfrage: Sagt ihr alle davon? Welches ist heute üblicher?

Diese Datei wird mit \`node scripts/aehnliche-liste.mjs\` erzeugt.

${teile.map(([titel, text, l]) => `## ${titel} (${l.length})\n\n${text ? `${text}\n\n` : ''}${l.map(zeile).join('\n')}`).join('\n\n')}
`,
)
console.log(teile.map(([t, , l]) => `${t}: ${l.length}`).join('\n'))
