// Ersatz für src/db.ts auf der Testseite: Es gibt keine Datenbank, also auch keinen echten Lernstand und keinen Abgleich.
const leer = { get: async () => undefined, toArray: async () => [], filter: () => leer, first: async () => undefined, last: async () => undefined, orderBy: () => leer, put: async () => undefined }
export const db = { karten: leer, lernlog: leer, einstellungen: leer, lektionslog: leer }
export const karteId = (wortId: string, richtung: string) => `${wortId}|${richtung}`
export const wiederholungId = (id: string, zeit: number) => `${id}|${zeit}`
export async function holeEinstellung<T>(_: string, standard: T): Promise<T> { return standard }
export async function setzeEinstellung() {}
export async function stempelSammeln(fertig: string[]) { return new Set(fertig) }
