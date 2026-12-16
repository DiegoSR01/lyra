import JSZip from 'jszip'
import { describe, expect, it } from 'vitest'
import { buildEpub } from './epubBuilder'

describe('libro generado desde PDF', () => {
  it('crea un EPUB válido con portada, capítulos, índice y marcas de hoja', async () => {
    const { epub, pageMap } = await buildEpub({ title: 'Ensayo <raro> & "comillas"', author: 'Ana', language: 'es' }, [
      { title: 'Introducción', blocks: [{ kind: 'pagemark', page: 1 }, { kind: 'heading', level: 1, text: 'Introducción', page: 1 }, { kind: 'paragraph', text: 'Hola & adiós <b>', page: 1 }] },
      { title: 'Desarrollo', blocks: [{ kind: 'pagemark', page: 2 }, { kind: 'paragraph', text: 'Texto.', page: 2 }] },
    ])
    const zip = await JSZip.loadAsync(await epub.arrayBuffer())
    const names = Object.keys(zip.files)
    expect(names[0]).toBe('mimetype')
    expect(await zip.file('mimetype')!.async('string')).toBe('application/epub+zip')
    const cap1 = await zip.file('OEBPS/cap1.xhtml')!.async('string')
    expect(cap1).toContain('<p>Hola &amp; adiós &lt;b&gt;</p>')
    expect(cap1.match(/<h1>/g)).toHaveLength(1) // el título no se duplica
    const cap2 = await zip.file('OEBPS/cap2.xhtml')!.async('string')
    expect(cap2).toContain('<h1>Desarrollo</h1>') // se añade el título que faltaba
    const opf = await zip.file('OEBPS/content.opf')!.async('string')
    expect(opf).toContain('Ensayo &lt;raro&gt; &amp; &quot;comillas&quot;')
    expect(pageMap).toEqual({ 1: 'cap1.xhtml#pg-1', 2: 'cap2.xhtml#pg-2' })
  })
})
