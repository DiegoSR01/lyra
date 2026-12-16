import { describe, expect, it } from 'vitest'
import { hasReadableText, toBlocks, toChapters, type PageText, type TextRun } from './pdfReflow'

/** Arma una página A4 a partir de líneas: [texto, tamaño, sangría?] */
function page(lines: (string | [string, number] | [string, number, number])[], opts: { header?: string; footer?: string } = {}): PageText {
  const runs: TextRun[] = []
  let y = 770
  if (opts.header) runs.push({ str: opts.header, x: 72, y: 815, width: 200, fontSize: 9 })
  for (const l of lines) {
    const [str, size, indent] = typeof l === 'string' ? [l, 11, 0] : [l[0], l[1], l[2] ?? 0]
    if (str === '') {
      y -= 14
      continue
    }
    runs.push({ str, x: 72 + indent, y, width: str.length * size * 0.5, fontSize: size })
    y -= size * 1.35
  }
  if (opts.footer) runs.push({ str: opts.footer, x: 290, y: 30, width: 20, fontSize: 9 })
  return { width: 595, height: 842, runs }
}

const long = 'Esta es una línea larga de texto que ocupa casi todo el ancho de la hoja impresa y sigue'

describe('PDF a libro', () => {
  it('une las líneas de un párrafo y separa párrafos por espacio vertical', () => {
    const blocks = toBlocks([page([long, 'hasta aquí.', '', long, 'y termina.'])])
    const paras = blocks.filter((b) => b.kind === 'paragraph')
    expect(paras).toHaveLength(2)
    expect(paras[0].text).toBe(`${long} hasta aquí.`)
  })

  it('une palabras cortadas con guion al final de la línea', () => {
    const blocks = toBlocks([page(['Había una vez un pequeño pala-', 'cio en medio del bosque y-', 'también un río.'])])
    const p = blocks.find((b) => b.kind === 'paragraph')
    expect(p && p.kind === 'paragraph' && p.text).toContain('pequeño palacio en medio')
    const soft = toBlocks([page(['desoxirribonu\u2010', 'cleico y electro\u00ad', 'encefalograma.'])]).find((b) => b.kind === 'paragraph')
    expect(soft && soft.kind === 'paragraph' && soft.text).toBe('desoxirribonucleico y electroencefalograma.')
  })

  it('reconoce títulos por su tamaño de letra', () => {
    const blocks = toBlocks([page([['Capítulo uno', 20], '', long, 'fin.', '', ['Una sección', 14], long, 'fin.'])])
    const heads = blocks.filter((b) => b.kind === 'heading')
    expect(heads.map((h) => h.kind === 'heading' && [h.text, h.level])).toEqual([
      ['Capítulo uno', 1],
      ['Una sección', 2],
    ])
  })

  it('quita números de página y encabezados repetidos', () => {
    const pages = Array.from({ length: 6 }, (_, i) => page([long, 'fin.'], { header: 'El Gran Libro — Autor', footer: String(i + 1) }))
    const text = toBlocks(pages)
      .filter((b) => b.kind === 'paragraph')
      .map((b) => (b.kind === 'paragraph' ? b.text : ''))
      .join(' ')
    expect(text).not.toContain('El Gran Libro')
    expect(text).not.toMatch(/\b[1-6]\b/)
  })

  it('un párrafo que sigue en la hoja siguiente no se corta', () => {
    const blocks = toBlocks([page([long, long]), page(['y aquí termina la idea.'])])
    const paras = blocks.filter((b) => b.kind === 'paragraph')
    expect(paras).toHaveLength(1)
    expect(paras[0].kind === 'paragraph' && paras[0].text.endsWith('y aquí termina la idea.')).toBe(true)
  })

  it('arma capítulos con el índice del PDF', () => {
    const blocks = toBlocks([page([long, 'uno.']), page([long, 'dos.']), page([long, 'tres.'])])
    const ch = toChapters(blocks, [
      { title: 'Primero', page: 1 },
      { title: 'Segundo', page: 2 },
    ])
    expect(ch.map((c) => c.title)).toEqual(['Primero', 'Segundo'])
    expect(ch[1].blocks.filter((b) => b.kind === 'paragraph')).toHaveLength(2)
  })

  it('sin índice usa los títulos grandes', () => {
    const blocks = toBlocks([page([['Uno', 20], long, 'a.']), page([['Dos', 20], long, 'b.'])])
    expect(toChapters(blocks).map((c) => c.title)).toEqual(['Uno', 'Dos'])
  })

  it('sin títulos divide en partes', () => {
    const blocks = toBlocks(Array.from({ length: 30 }, () => page([long, 'fin.'])))
    expect(toChapters(blocks).map((c) => c.title)).toEqual(['Parte 1', 'Parte 2', 'Parte 3'])
  })

  it('detecta PDFs escaneados (sin texto)', () => {
    expect(hasReadableText([{ width: 595, height: 842, runs: [] }])).toBe(false)
    expect(hasReadableText([page(Array(10).fill(long))])).toBe(true)
  })

  it('lee las hojas a dos columnas en orden: primero la izquierda, luego la derecha', () => {
    const runs: TextRun[] = [{ str: 'Título del artículo', x: 150, y: 790, width: 300, fontSize: 18 }]
    for (let i = 0; i < 15; i++) {
      runs.push({ str: `izquierda ${i} texto de la primera columna`, x: 60, y: 750 - i * 14, width: 220, fontSize: 10 })
      runs.push({ str: `derecha ${i} texto de la segunda columna`, x: 315, y: 750 - i * 14, width: 220, fontSize: 10 })
    }
    const blocks = toBlocks([{ width: 595, height: 842, runs }])
    const text = blocks.flatMap((b) => (b.kind === 'paragraph' || b.kind === 'heading' ? [b.text] : [])).join(' ')
    expect(text.indexOf('Título')).toBe(0)
    expect(text.indexOf('izquierda 14')).toBeLessThan(text.indexOf('derecha 0'))
    expect(text).not.toMatch(/izquierda 0 texto de la primera columna derecha/)
  })
})
