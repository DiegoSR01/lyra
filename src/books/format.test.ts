import { describe, expect, it } from 'vitest'
import { cleanMeta, detectFormat, titleFromFilename, usefulTitle } from './format'

const bytes = (s: string) => new TextEncoder().encode(s)

describe('formato de archivo', () => {
  it('reconoce PDF por su firma aunque el nombre mienta', () => {
    expect(detectFormat('libro.epub', bytes('%PDF-1.7 ...'))).toBe('pdf')
  })
  it('reconoce EPUB por extensión y por su mimetype interno', () => {
    expect(detectFormat('a.epub', bytes('PK\u0003\u0004'))).toBe('epub')
    const zip = 'PK\u0003\u0004' + ' '.repeat(26) + 'mimetypeapplication/epub+zip'
    expect(detectFormat('descarga', bytes(zip))).toBe('epub')
  })
  it('rechaza lo que no es libro', () => {
    expect(detectFormat('foto.jpg', bytes('ÿØÿ'))).toBeNull()
    expect(detectFormat('cosas.zip', bytes('PK\u0003\u0004 nada'))).toBeNull()
  })
})

describe('títulos legibles', () => {
  it('convierte nombres de archivo en títulos', () => {
    expect(titleFromFilename('el_principito-v2 (1).epub')).toBe('El principito v2')
    expect(titleFromFilename('.pdf')).toBe('Libro sin título')
  })
  it('limpia metadatos', () => {
    expect(cleanMeta('  Rayuela \n ')).toBe('Rayuela')
    expect(cleanMeta('   ')).toBeNull()
    expect(cleanMeta(undefined)).toBeNull()
  })
})

describe('títulos basura en los PDF', () => {
  it('descarta títulos sin sentido', () => {
    for (const t of ['about:blank', 'Untitled', 'Document1', 'https://ejemplo.com/x', '1234', 'index.html']) expect(usefulTitle(t)).toBeNull()
  })
  it('limpia los que vienen de Word', () => {
    expect(usefulTitle('Microsoft Word - Mi tesis final.docx')).toBe('Mi tesis final')
  })
  it('respeta los títulos buenos', () => {
    expect(usefulTitle('Cien años de soledad')).toBe('Cien años de soledad')
  })
})
