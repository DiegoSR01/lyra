import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, effectiveWarmth, isNight, loadSettings, sanitize, saveSettings, withAmbient } from './settings'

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

  it('la luz cálida automática solo actúa de noche y nunca baja la elegida', () => {
    const at = (h: number, m = 0) => new Date(2026, 11, 15, h, m)
    expect(isNight(at(21))).toBe(true)
    expect(isNight(at(3))).toBe(true)
    expect(isNight(at(12))).toBe(false)
    expect(isNight(at(19, 29))).toBe(false)
    const s = { ...DEFAULT_SETTINGS, warmth: 10, autoNightWarmth: true }
    expect(effectiveWarmth(s, at(22))).toBe(45)
    expect(effectiveWarmth(s, at(12))).toBe(10)
    expect(effectiveWarmth({ ...s, warmth: 80 }, at(22))).toBe(80)
    expect(effectiveWarmth({ ...s, autoNightWarmth: false }, at(22))).toBe(10)
  })
})
