// Eine kurze Hupe beim Antippen eines Fahrzeugs, dieselbe wie am Jeepney. Große Wagen hupen tiefer.
import { spielen } from '../../klang'

export const hupen = (tief: boolean) => { spielen('hupe', { tempo: tief ? 0.62 : 0.94 + Math.random() * 0.14, warten: 200 }) }
