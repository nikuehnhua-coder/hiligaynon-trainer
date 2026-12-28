// Einstieg: zuerst das kleine Intro, damit sofort etwas zu sehen ist. Die App lädt dahinter, aber erst, wenn der Zeichner des Intros
// läuft: Auf dem iPhone kommt er sonst erst dran, wenn die App fertig aufgebaut ist (gemessen: 3 Sekunden leerer Bildschirm).
import { introLaeuft } from './intro/intro.ts'
import { notausgang } from './notausgang.ts'

notausgang()
// Die Messseite misst auch die Startanimation, von Anfang an
if (/[?&]messen\b/.test(location.search)) void import('./messen/schreiber.ts').then((m) => m.beginnen())
introLaeuft.then(() => import('./main.tsx')).catch(() => notausgang(0))
