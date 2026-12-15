import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, loadSettings, sanitize, saveSettings, withAmbient } from './settings'

describe('ajustes de confort', () => {
  it('sin datos guardados usa los valores predeterminados', () => {
    expect(sanitize(null)).toEqual(DEFAULT_SETTINGS)
  })

  it('repara datos corruptos o fuera de rango', () => {
    const s = sanitize({ ambient: 'neon', warmth: 500, fontSize: 2, font: 'comic', lineHeight: 'x' })
    expect(s.ambient).toBe(DEFAULT_SETTINGS.ambient)
    expect(s.warmth).toBe(100)
    expect(s.fontSize).toBe(14)
    expect(s.font).toBe('editorial')
    expect(s.lineHeight).toBe(DEFAULT_SETTINGS.lineHeight)
  })

  it('el modo nocturno sube la luz cálida pero respeta una más alta', () => {
    expect(withAmbient({ ...DEFAULT_SETTINGS, warmth: 0 }, 'night-rest').warmth).toBe(55)
    expect(withAmbient({ ...DEFAULT_SETTINGS, warmth: 80 }, 'night-rest').warmth).toBe(80)
  })

  it('guarda y recupera', () => {
    const mem = new Map<string, string>()
    const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) }
    saveSettings({ ...DEFAULT_SETTINGS, fontSize: 22 }, storage)
    expect(loadSettings(storage).fontSize).toBe(22)
  })

  it('JSON roto no rompe la app', () => {
    expect(loadSettings({ getItem: () => '{oops' })).toEqual(DEFAULT_SETTINGS)
  })
})
