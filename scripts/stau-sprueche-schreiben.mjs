// Schreibt aus data/stau/sprueche.json die lesbare Liste für die Muttersprachlerin: node scripts/stau-sprueche-schreiben.mjs
import { readFileSync, writeFileSync } from 'node:fs'
const l = JSON.parse(readFileSync('data/stau/sprueche.json', 'utf8')).sprueche
const GROB = ['harmless', 'grumpy', 'rude', 'very rude']
const WANN = { 0: 'just arrived', 1: 'after about a day', 2: 'after 2–3 days', 3: 'after 4–7 days', 4: 'after a week', 5: 'after a week or more' }
const zeile = (s) => `| ${s.hil} | ${s.en} | ${s.sprache === 'tl' ? 'Tagalog, ' : ''}${GROB[s.derbheit]} | ${s.froh ? 'when the road clears' : WANN[s.stufe[0]]} | ${s.vertrauen === 'mittel' || s.vertrauen === 'hoch' ? 'from a book' : s.vertrauen === 'ungeprueft' ? '**not sure at all**' : 'please check'} | |`
const teil = (titel, f) => `## ${titel}\n\n| Hiligaynon | Meaning | How rude? | When? | Source | OK? / better |\n|---|---|---|---|---|---|\n${l.filter(f).map(zeile).join('\n')}\n`
writeFileSync('data/stau/LISTE-ENGLISH.md', `# Traffic jam: what the people shout

In the app, a traffic jam builds up behind the jeepney when I don't study for a few days. The people waiting get more and more
annoyed and say these things in small speech bubbles. It should sound like real everyday Hiligaynon in Iloilo and Bacolod today,
funny but never mean about anyone's origin, religion, looks, disability or sexuality.

**What helps me most:** Does it sound natural? Is it spelled the way you would text it? Is it as rude as I think? What would people
*really* shout in a traffic jam? Just write in the last column, or send me a voice message.

${teil('Polite and annoyed', (s) => !s.froh && s.derbheit < 2)}
${teil('Swearing', (s) => s.derbheit >= 2)}
${teil('Friendly, when the road clears', (s) => s.froh)}`)
