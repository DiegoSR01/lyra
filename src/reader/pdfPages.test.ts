import { describe, expect, it } from 'vitest'
import { clampPage, fitPage, parsePageLocator } from './pdfPages'

describe('páginas de PDF', () => {
  it('lee la posición guardada', () => {
    expect(parsePageLocator('page:12')).toBe(12)
    expect(parsePageLocator('page:0')).toBe(1)
    expect(parsePageLocator('epubcfi(/6/2)')).toBeNull()
    expect(parsePageLocator(null)).toBeNull()
  })

  it('no se sale del documento', () => {
    expect(clampPage(0, 10)).toBe(1)
    expect(clampPage(11, 10)).toBe(10)
    expect(clampPage(5, 10)).toBe(5)
  })

  it('una hoja A4 llena el alto de un teléfono sin deformarse', () => {
    const { w, h } = fitPage(378, 820, 1.414)
    expect(h).toBeLessThanOrEqual(820)
    expect(w).toBe(378) // limita el ancho en vertical
    expect(h / w).toBeCloseTo(1.414, 1)
  })

  it('en horizontal la hoja ocupa todo el alto', () => {
    const { w, h } = fitPage(1000, 600, 1.414)
    expect(h).toBe(600)
    expect(w).toBeLessThan(1000)
  })

  it('sin espacio no dibuja nada', () => {
    expect(fitPage(0, 500, 1.4)).toEqual({ w: 0, h: 0 })
  })
})

describe('recorte de márgenes', () => {
  /** Página blanca de w×h con un bloque de "tinta" negra. */
  const page = (w: number, h: number, ink: { x: number; y: number; w: number; h: number }) => {
    const px = new Uint8ClampedArray(w * h * 4).fill(255)
    for (let y = ink.y; y < ink.y + ink.h; y++)
      for (let x = ink.x; x < ink.x + ink.w; x++) {
        const i = (y * w + x) * 4
        px[i] = px[i + 1] = px[i + 2] = 0
      }
    return px
  }

  it('recorta los márgenes blancos alrededor del texto', async () => {
    const { contentBox } = await import('./pdfPages')
    const box = contentBox(page(100, 140, { x: 20, y: 25, w: 60, h: 90 }), 100, 140, 0)
    expect(box.x).toBeCloseTo(0.2)
    expect(box.w).toBeCloseTo(0.6)
    expect(box.y).toBeCloseTo(25 / 140)
    expect(box.h).toBeCloseTo(90 / 140)
  })

  it('no recorta una página en blanco ni una que ya está llena', async () => {
    const { contentBox, FULL_PAGE } = await import('./pdfPages')
    expect(contentBox(new Uint8ClampedArray(50 * 50 * 4).fill(255), 50, 50)).toEqual(FULL_PAGE)
    expect(contentBox(page(50, 50, { x: 1, y: 1, w: 48, h: 48 }), 50, 50)).toEqual(FULL_PAGE)
  })

  it('funciona con fondo crema (no solo blanco)', async () => {
    const { contentBox } = await import('./pdfPages')
    const px = page(100, 100, { x: 30, y: 30, w: 40, h: 40 })
    for (let i = 0; i < px.length; i += 4) if (px[i] === 255) { px[i] = 244; px[i + 1] = 236; px[i + 2] = 216 }
    expect(contentBox(px, 100, 100, 0).w).toBeCloseTo(0.4)
  })
})
