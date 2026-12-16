import { describe, expect, it } from 'vitest'
import { contrastRatio } from '../theme/contrast'
import { coverTitle, designFor, PALETTES } from './coverDesign'

describe('portadas de Lyra', () => {
  it('cada libro tiene siempre la misma portada', () => {
    expect(designFor('abc123', 'Rayuela')).toEqual(designFor('abc123', 'Rayuela'))
  })

  it('libros distintos usan colores variados', () => {
    const names = new Set(Array.from({ length: 40 }, (_, i) => designFor(`libro-${i}`, 'x').palette.name))
    expect(names.size).toBeGreaterThanOrEqual(6)
  })

  it('el título se lee bien sobre cualquier color', () => {
    for (const p of PALETTES) {
      expect(contrastRatio(p.ink, p.from)).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(p.ink, p.to)).toBeGreaterThanOrEqual(7)
    }
  })

  it('los títulos largos usan letra más chica', () => {
    expect(designFor('a', 'Odisea').titleSize).toBeGreaterThan(designFor('a', 'Historia de la decadencia y caída del Imperio romano').titleSize)
  })

  it('una palabra larga se achica para no cortarse', () => {
    expect(designFor('a', 'Desordenado').titleSize).toBeLessThanOrEqual(130 / 11)
    expect(designFor('a', 'Electroencefalografista').titleSize).toBeGreaterThanOrEqual(5.6)
  })

  it('recorta títulos larguísimos por palabra', () => {
    const t = coverTitle('Tratado completo, sistemático y comentado sobre la lectura en pantalla y el cuidado de los ojos en la era digital', 60)
    expect(t.length).toBeLessThanOrEqual(61)
    expect(t.endsWith('…')).toBe(true)
    expect(t).not.toMatch(/\s…$/)
  })
})
