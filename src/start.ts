// Einstieg: zuerst das kleine Intro, damit sofort etwas zu sehen ist; die App lädt gleichzeitig dahinter.
import './intro/intro.ts'
import { notausgang } from './notausgang.ts'

notausgang()
import('./main.tsx').catch(() => notausgang(0))
