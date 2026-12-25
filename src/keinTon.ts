// „Gerade kein Ton“: gilt nur auf diesem Gerät und bis zum Ende des Lerntags, danach kommen Höraufgaben von selbst wieder.
import { useSyncExternalStore } from 'react'
import { lerntag } from './lerntag'

const NAME = 'kein-ton'
const horcher = new Set<() => void>()
let hier: string | null = null // falls der Browser nichts speichern kann

export function keinTon(): boolean {
  const heute = lerntag(Date.now())
  try {
    return (localStorage.getItem(NAME) ?? hier) === heute
  } catch {
    return hier === heute
  }
}
export function keinTonSetzen(an: boolean) {
  hier = an ? lerntag(Date.now()) : null
  try {
    if (hier) localStorage.setItem(NAME, hier)
    else localStorage.removeItem(NAME)
  } catch {
    /* gilt dann bis zum Schließen */
  }
  horcher.forEach((f) => f())
}
export const useKeinTon = () =>
  useSyncExternalStore((f) => {
    horcher.add(f)
    return () => horcher.delete(f)
  }, keinTon)
