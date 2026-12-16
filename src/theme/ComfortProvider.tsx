import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AmbientId } from './ambients'
import { applyToDocument } from './apply'
import { ComfortContext } from './context'
import { loadSettings, sanitize, saveSettings, withAmbient, type ComfortSettings } from './settings'

export function ComfortProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<ComfortSettings>(() => loadSettings())

  useEffect(() => {
    applyToDocument(settings)
    saveSettings(settings)
    if (!settings.autoNightWarmth) return
    // Revisa cada minuto si ya anocheció; el cambio de luz es gradual (RN-05).
    const t = setInterval(() => applyToDocument(settings), 60_000)
    return () => clearInterval(t)
  }, [settings])

  const update = useCallback((patch: Partial<ComfortSettings>) => setSettings((s) => sanitize({ ...s, ...patch })), [])
  const setAmbient = useCallback((id: AmbientId) => setSettings((s) => withAmbient(s, id)), [])
  const value = useMemo(() => ({ settings, update, setAmbient }), [settings, update, setAmbient])

  return <ComfortContext.Provider value={value}>{children}</ComfortContext.Provider>
}
