import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from '../theme/settings'
import { epubThemeRules } from './epubTheme'

describe('estilo del libro EPUB', () => {
  it('aplica el ambiente, la letra y el tamaño elegidos', () => {
    const r = epubThemeRules({ ...DEFAULT_SETTINGS, ambient: 'soft-night', fontSize: 22, font: 'friendly' })
    expect(r['html, body'].background).toContain('#1E1D1B')
    expect(r.body['font-size']).toBe('22px !important')
    expect(r.body['font-family']).toContain('Atkinson')
  })
  it('atenúa las imágenes solo en ambientes nocturnos (RN-06)', () => {
    expect(epubThemeRules({ ...DEFAULT_SETTINGS, ambient: 'day' })['img, svg, image, video'].filter).toBe('brightness(1)')
    expect(epubThemeRules({ ...DEFAULT_SETTINGS, ambient: 'night-rest' })['img, svg, image, video'].filter).toBe('brightness(0.55)')
  })
})
