import { describe, expect, it } from 'vitest'
import { pageLocatorToBook, toOriginalPage } from './locators'

const map = { 1: 'cap1.xhtml#pg-1', 2: 'cap1.xhtml#pg-2', 5: 'cap2.xhtml#pg-5' }

describe('cambiar entre libro y PDF original', () => {
  it('lleva la hoja del PDF a su lugar en el libro', () => {
    expect(pageLocatorToBook('page:2', map)).toBe('cap1.xhtml#pg-2')
    expect(pageLocatorToBook('page:4', map)).toBe('cap1.xhtml#pg-2') // hoja sin texto: la anterior
    expect(pageLocatorToBook('page:9', map)).toBe('cap2.xhtml#pg-5')
  })
  it('deja intactas las posiciones del libro', () => {
    expect(pageLocatorToBook('epubcfi(/6/4!/4/2)', map)).toBe('epubcfi(/6/4!/4/2)')
    expect(pageLocatorToBook(null, map)).toBeNull()
  })
  it('del libro vuelve a la hoja original según lo leído', () => {
    expect(toOriginalPage('epubcfi(/6/4)', 0.5, 101, map)).toBe('page:51')
    expect(toOriginalPage('page:7', 0.9, 100, map)).toBe('page:7')
    expect(toOriginalPage(null, 0, 10, map)).toBeNull()
  })
})
