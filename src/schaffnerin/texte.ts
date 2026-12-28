// Alles, was die Schaffnerin sagt, an einer Stelle: [deutsch, englisch]. Hiligaynon steht hier nie, nur die Kennung eines Satzes aus data/saetze.
// Ton: herzlich, schlagfertig, ein bisschen frech. Nie belehrend, nie ein Vorwurf. Höchstens zwei kurze Sätze je Blase.
// Zu Orten nur Belegtes (Quellen: data/QUELLEN.md, Abschnitt „Was die Schaffnerin über Orte sagt“).
import { alleLinien, LINIEN } from '../route'
import type { Haltung, MUND } from './puppe'

/** Arbeitsname. Nur hier ändern, die Texte holen ihn sich */
export const NAME = 'Maymay'

export type Zweisprachig = readonly [string, string]
export interface Blase {
  haltung: Haltung
  /** anderer Gesichtsausdruck als sonst bei dieser Haltung */
  miene?: keyof typeof MUND
  text: Zweisprachig
  /** Kennung eines Satzes aus data/saetze, der mit Übersetzung darunter steht */
  satz?: string
  /** Darauf zeigt sie: das erste sichtbare davon */
  ziel?: string
}

/** Erste und letzte Linie, die in der App wirklich zu sehen ist: Kommt eine dazu, stimmt der Satz von selbst */
const [ERSTE, LETZTE] = [LINIEN[alleLinien[0]], LINIEN[alleLinien[alleLinien.length - 1]]]

export const EINFUEHRUNG: Blase[] = [
  { haltung: 'winken', text: [`Hallo! Ich bin ${NAME}, ich kassiere im Island Queen. Rück ein Stück, ich zeig dir alles.`, `Hi! I’m ${NAME}, I collect the fares on the Island Queen. Scoot over, I’ll show you around.`] },
  { haltung: 'zeigen', ziel: '.buehne', text: ['Das ist unsere Strecke. An jedem Halt lernst du neue Wörter, dann fahren wir weiter.', 'This is our route. You pick up new words at every stop, then we drive on.'] },
  { haltung: 'zeigenLinien', ziel: '.linien-wahl, .fp-linien', text: [`Hier sind alle Linien, von ${ERSTE.name} bis ${LETZTE.name}. Eine nach der anderen, wir haben Zeit.`, `Here are all the routes, from ${ERSTE.nameEn ?? ERSTE.name} to ${LETZTE.nameEn ?? LETZTE.name}. One after the other, there’s no rush.`] },
  { haltung: 'zeigenUnten', ziel: '.tab[data-tab="vokabeln"]', text: ['Was du gelernt hast, liegt hier. Bevor dir ein Wort entwischt, hol ich es zurück.', 'Everything you’ve learned lives here. Before a word slips away, I’ll bring it back.'] },
  { haltung: 'zeigenUnten', miene: 'lacht', ziel: '.tab[data-tab="profil"]', text: ['Da sind deine Stempel und die Einstellungen. Mich kannst du dort auch abschalten, aber wer macht denn so was.', 'Your stamps and the settings are here. You can switch me off there too, but who would do that.'] },
  { haltung: 'jubeln', satz: 's3-sige-dali', text: ['Genug geredet, hier geht’s los. Acht bis zehn Wörter, das schaffst du sogar im Stehen.', 'Enough talking, this is where it starts. Eight to ten words, you can do that standing up.'] },
]

export const HALLO: Blase = { haltung: 'winken', text: [`Wir fahren schon so lange zusammen, und ich hab mich nie vorgestellt! ${NAME}, ich kassiere hier.`, `All these rides together and I never introduced myself! ${NAME}, I collect the fares here.`] }

/** Beim ersten Mal auf einer Linie. Linie 1 zeigt schon die Einführung */
export const LINIEN_BLASEN: Record<number, Blase> = {
  2: { haltung: 'zeigen', satz: 's2-ang-syudad-malayo-sa-baryo', text: ['Raus aus der Stadt! Unterwegs kommt Miag-ao, die Kirche dort ist Welterbe.', 'Out of the city! We’ll pass Miag-ao, and its church is a World Heritage Site.'] },
  3: { haltung: 'lachen', satz: 's2-dala-sang-mangga', text: ['Guimaras, die Insel mit den berühmt süßen Mangos! Ich hab extra eine leere Tasche dabei.', 'Guimaras, the island with the famously sweet mangoes! I brought an empty bag just for that.'] },
  4: { haltung: 'erklaeren', satz: 's2-masakay-sila-sa-bapor', text: ['Runter von der Fähre, wir sind auf Negros! Mehr als die Hälfte vom Zucker des Landes kommt von hier.', 'Off the ferry, we’re on Negros! More than half of the country’s sugar comes from here.'] },
  5: { haltung: 'jubeln', satz: 's2-gusto-ko-magkaon', text: ['Capiz! Roxas City ist bekannt für Fisch und Muscheln. Ich hoffe, du hast noch nichts gegessen.', 'Capiz! Roxas City is known for fish and shellfish. I hope you haven’t eaten yet.'] },
  6: { haltung: 'zeigen', satz: 's2-nagdakop-sila-sang-isda', text: ['Jetzt geht’s hoch in den Norden, bis zu den Fischern von Estancia und Carles. Mach das Fenster auf!', 'Now we’re heading up north, all the way to the fishermen of Estancia and Carles. Open the window!'] },
  7: { haltung: 'ueberrascht', satz: 's2-nagalupad-ang-pispis', text: ['Mindanao, und ein Jeepney im Flugzeug! Viele Familien hier stammen aus Iloilo, darum verstehst du sie.', 'Mindanao, and a jeepney on a plane! Many families here came from Iloilo, that’s why you’ll understand them.'] },
}
/** Kommt eine Linie dazu, für die hier noch nichts steht */
export const LINIE_SONST: Blase = { haltung: 'jubeln', satz: 's3-sige-dali', text: ['Eine neue Linie! Festhalten, hier war ich auch noch nicht.', 'A new route! Hold on, I’ve never been here either.'] }

export const FAELLIG: Blase = { haltung: 'erklaeren', text: ['„Fällig“ heißt: Das Wort will bald aussteigen. Frisch es kurz auf, dann fährt es wieder ein ganzes Stück mit.', '“Due” means: that word is about to get off. Refresh it quickly and it’ll ride along for quite a while again.'] }

/** Ab und zu, höchstens einmal am Tag */
export const SPRUECHE = {
  halt: [
    { haltung: 'jubeln', text: ['Halt geschafft! Und der Stempel ist sogar gerade geworden.', 'Stop done! And the stamp even came out straight.'] },
    { haltung: 'lachen', text: ['Schon fertig? Ich hab noch nicht mal das Wechselgeld gezählt.', 'Done already? I haven’t even counted the change yet.'] },
    { haltung: 'winken', text: ['Wieder ein Halt weniger. Der Fahrer hupt nur für dich.', 'One more stop behind us. The driver is honking just for you.'] },
    { haltung: 'ueberrascht', text: ['Das ging ja schnell! Hast du heimlich geübt?', 'That was quick! Have you been practising in secret?'] },
    { haltung: 'jubeln', satz: 's1-salamat-gid', text: ['So fahr ich gern. Diese Runde geht aufs Haus!', 'This is my kind of ride. This one’s on the house!'] },
  ],
  pause: [
    { haltung: 'winken', text: ['Da bist du ja! Ich hab dir den Platz am Fenster freigehalten.', 'There you are! I saved you the window seat.'] },
    { haltung: 'lachen', text: ['Schön, dass du da bist! Der Hahn auf dem Dach hat auch schon gefragt.', 'Good to see you! Even the rooster on the roof was asking about you.'] },
    { haltung: 'ueberrascht', text: ['Hey, ein bekanntes Gesicht! Steig ein, wir wollten gerade los.', 'Hey, a familiar face! Hop on, we were just about to leave.'] },
    { haltung: 'erklaeren', text: ['Willkommen zurück! Wir fangen ganz gemütlich an, der Motor ist auch noch kalt.', 'Welcome back! We’ll take it easy, the engine is still cold too.'] },
  ],
  stau: [
    { haltung: 'genervt', text: ['Siehst du das hinter uns? Eine Lektion, und die hören auf zu hupen.', 'See what’s behind us? One lesson and they’ll stop honking.'] },
    { haltung: 'nachdenken', text: ['Ich überlege, ob ich bei den Leuten hinter uns auch kassieren soll.', 'I’m wondering if I should collect fares from everyone behind us too.'] },
    { haltung: 'genervt', satz: 's1-dali-lang', text: ['Seit einer Stunde erzähle ich denen dasselbe.', 'I’ve been telling them the same thing for an hour.'] },
    { haltung: 'lachen', text: ['Der hinter uns hat schon angefangen zu kochen. Riecht gar nicht schlecht.', 'The guy behind us has started cooking. Smells pretty good, actually.'] },
  ],
} satisfies Record<string, Blase[]>
export type SpruchArt = keyof typeof SPRUECHE

export const KNOEPFE = {
  weiter: ['Weiter', 'Next'],
  los: ['Erste Lektion starten', 'Start the first lesson'],
  fertig: ['Alles klar', 'Got it'],
  ueberspringen: ['Überspringen', 'Skip'],
  schliessen: ['Schließen', 'Close'],
} satisfies Record<string, Zweisprachig>
