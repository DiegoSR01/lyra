import { describe, expect, it } from 'vitest'
import { splitTitleAuthor, stripAuthorFromTitle, validAuthor } from './authors'

describe('autores', () => {
  it('acepta nombres reales', () => {
    for (const a of ['Yuval Noah Harari', 'Gabriel García Márquez', 'J. R. R. Tolkien', 'Anónimo', 'Equipo de Lyra', "Flannery O'Connor"]) expect(validAuthor(a)).toBe(a)
  })
  it('quita prefijos como "por"', () => {
    expect(validAuthor('por Isabel Allende')).toBe('Isabel Allende')
  })
  it('descarta programas, usuarios y relleno', () => {
    for (const a of ['SolidWorks', 'Microsoft Office User', 'Adobe Acrobat 11.0', 'admin', 'jsmith', 'PC', 'Unknown', 'Desconocido', 'user@mail.com', 'HP Scan', 'pc01', 'Administrador', 'calibre (5.1)', '', '   ', 'n/a'])
      expect(validAuthor(a)).toBeNull()
  })
})

describe('título y autor desde el nombre del archivo', () => {
  it('separa "Título - Autor"', () => {
    expect(splitTitleAuthor('El tejido del cosmos - Brian Greene.pdf')).toEqual({ title: 'El tejido del cosmos', author: 'Brian Greene' })
    expect(splitTitleAuthor('Gregorio Doval - Fraudes, engaños y timos de la historia.pdf')).toEqual({ title: 'Fraudes, engaños y timos de la historia', author: 'Gregorio Doval' })
  })
  it('no inventa autores cuando la otra parte no es un nombre', () => {
    expect(splitTitleAuthor('Manual de usuario - versión 2.pdf').author).toBeNull()
    expect(splitTitleAuthor('Química - tema 3.pdf').author).toBeNull()
    expect(splitTitleAuthor('Psicologia de las masas.pdf')).toEqual({ title: 'Psicologia de las masas', author: null })
  })
})

describe('autor pegado al título', () => {
  it('lo quita del final o del principio', () => {
    expect(stripAuthorFromTitle('El tejido del cosmos Brian Greene', 'Brian Greene')).toBe('El tejido del cosmos')
    expect(stripAuthorFromTitle('Historia de la ciencia (Ian Crofton)', 'Ian Crofton')).toBe('Historia de la ciencia')
    expect(stripAuthorFromTitle('Harari - Sapiens', 'Harari')).toBe('Sapiens')
  })
  it('no toca títulos que no lo llevan', () => {
    expect(stripAuthorFromTitle('Rayuela', 'Julio Cortázar')).toBe('Rayuela')
    expect(stripAuthorFromTitle('Rayuela', null)).toBe('Rayuela')
  })
})

describe('splitTrailingAuthor', () => {
  it('separa el autor pegado al final de un título en estilo oración', async () => {
    const { splitTrailingAuthor } = await import('./authors')
    expect(splitTrailingAuthor('El tejido del cosmos Brian Greene')).toEqual({ title: 'El tejido del cosmos', author: 'Brian Greene' })
    expect(splitTrailingAuthor('Historia de la ciencia sin los trozos aburridos Ian Crofton').author).toBe('Ian Crofton')
    expect(splitTrailingAuthor('Fraudes, engaños y timos de la historia Gregorio Doval').title).toBe('Fraudes, engaños y timos de la historia')
  })
  it('no toca títulos que solo terminan en nombres propios', async () => {
    const { splitTrailingAuthor } = await import('./authors')
    for (const t of ['Historia de América Latina', 'Breve historia del Imperio Romano', 'Homo Deus: A Brief History of Tomorrow', 'Psicología de las masas', 'Los pilares de la Tierra Ken Follett']) {
      expect(splitTrailingAuthor(t).author).toBeNull()
    }
  })
})

describe('resolveTitleAuthor', () => {
  it('limpia autores falsos y separa el autor del nombre de archivo', async () => {
    const { resolveTitleAuthor } = await import('./authors')
    expect(resolveTitleAuthor('Psicología de las masas', 'SOLIDWORKS', 'x.pdf')).toEqual({ title: 'Psicología de las masas', author: null })
    expect(resolveTitleAuthor(null, null, 'El tejido del cosmos - Brian Greene.pdf')).toEqual({ title: 'El tejido del cosmos', author: 'Brian Greene' })
    expect(resolveTitleAuthor(null, 'admin', 'el_tejido_del_cosmos (1).pdf')).toEqual({ title: 'El tejido del cosmos', author: null })
    expect(resolveTitleAuthor('Homo Deus: A Brief History of Tomorrow', 'Yuval Noah Harari', null)).toEqual({ title: 'Homo Deus: A Brief History of Tomorrow', author: 'Yuval Noah Harari' })
    expect(resolveTitleAuthor('Cosmos Carl Sagan', 'Carl Sagan', null).title).toBe('Cosmos')
  })
})
