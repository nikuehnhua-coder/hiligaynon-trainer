// Nacht in der Szene: Was tagsüber passiert (Feldarbeit, Baden, Wäsche), fehlt dann; dafür gibt es eigene Nachtszenen.
import { createContext, useContext, type ReactNode } from 'react'

export const Spaet = createContext(false)
export const NurTag = ({ children }: { children: ReactNode }) => (useContext(Spaet) ? null : <>{children}</>)
export const NurNacht = ({ children }: { children: ReactNode }) => (useContext(Spaet) ? <>{children}</> : null)
