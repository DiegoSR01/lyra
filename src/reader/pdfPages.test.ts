import { describe, expect, it } from 'vitest'
import { pageWindow, parsePageLocator } from './pdfPages'

describe('páginas de PDF', () => {
  it('lee la posición guardada', () => {
    expect(parsePageLocator('page:12')).toBe(12)
    expect(parsePageLocator('page:0')).toBe(1)
    expect(parsePageLocator('epubcfi(/6/2)')).toBeNull()
    expect(parsePageLocator(null)).toBeNull()
  })
  it('solo dibuja ±3 páginas alrededor de la actual', () => {
    expect([...pageWindow(10, 300, 3)]).toEqual([7, 8, 9, 10, 11, 12, 13])
    expect([...pageWindow(1, 300, 3)]).toEqual([1, 2, 3, 4])
    expect([...pageWindow(5, 5, 3)]).toEqual([2, 3, 4, 5])
  })
})
