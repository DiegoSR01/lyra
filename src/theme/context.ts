import { createContext, useContext } from 'react'
import type { AmbientId } from './ambients'
import type { ComfortSettings } from './settings'

export interface ComfortContextValue {
  settings: ComfortSettings
  update: (patch: Partial<ComfortSettings>) => void
  setAmbient: (id: AmbientId) => void
}

export const ComfortContext = createContext<ComfortContextValue | null>(null)

export function useComfort(): ComfortContextValue {
  const ctx = useContext(ComfortContext)
  if (!ctx) throw new Error('useComfort debe usarse dentro de <ComfortProvider>')
  return ctx
}
