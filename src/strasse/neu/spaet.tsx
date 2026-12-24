// Nacht in der Szene: Was tagsüber passiert (Feldarbeit, Baden, Wäsche), fehlt dann; dafür gibt es eigene Nachtszenen.
import { createContext, useContext, type ReactNode } from 'react'

export const Spaet = createContext(false)
export const NurTag = ({ children }: { children: ReactNode }) => (useContext(Spaet) ? null : <>{children}</>)
export const NurNacht = ({ children }: { children: ReactNode }) => (useContext(Spaet) ? <>{children}</> : null)

/** Tagesabschnitt für Orte, die sich über den Tag füllen und leeren (Markt in Oton) */
export type Phase = 'morgen' | 'mittag' | 'abend' | 'nacht'
export const Tagesphase = createContext<Phase>('mittag')
export const phaseUm = (stunde: number, spaet: boolean): Phase => (spaet ? 'nacht' : stunde < 10 ? 'morgen' : stunde < 15.5 ? 'mittag' : 'abend')
