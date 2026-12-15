import { describe, expect, it } from 'vitest'
import { AMBIENTS } from './ambients'
import { contrastRatio, luminance } from './contrast'

describe('contraste de los ambientes', () => {
  for (const a of Object.values(AMBIENTS)) {
    it(`${a.name}: el texto principal es cómodo (AA o mejor)`, () => {
      expect(contrastRatio(a.colors.text, a.colors.background)).toBeGreaterThanOrEqual(7)
      expect(contrastRatio(a.colors.text, a.colors.surface)).toBeGreaterThanOrEqual(7)
    })
    it(`${a.name}: el texto secundario sigue siendo legible`, () => {
      expect(contrastRatio(a.colors.textMuted, a.colors.background)).toBeGreaterThanOrEqual(4.5)
    })
    it(`${a.name}: los botones de acento se leen bien`, () => {
      expect(contrastRatio(a.colors.accentText, a.colors.accent)).toBeGreaterThanOrEqual(4.5)
    })
    it(`${a.name}: sin blanco puro ni negro absoluto`, () => {
      expect(a.colors.background.toUpperCase()).not.toBe('#FFFFFF')
      expect(a.colors.background.toUpperCase()).not.toBe('#000000')
    })
  }

  it('los ambientes oscuros no son agresivos (contraste no excesivo)', () => {
    for (const a of Object.values(AMBIENTS).filter((x) => x.isDark)) {
      expect(contrastRatio(a.colors.text, a.colors.background)).toBeLessThanOrEqual(15)
      expect(luminance(a.colors.background)).toBeLessThan(0.03)
    }
  })
})
