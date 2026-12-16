import type { BookFormat } from './repository'

/** Detecta el formato por el contenido (firma del archivo), no solo por el nombre. */
export function detectFormat(name: string, head: Uint8Array): BookFormat | null {
  const isZip = head[0] === 0x50 && head[1] === 0x4b // "PK"
  const isPdf = head[0] === 0x25 && head[1] === 0x50 && head[2] === 0x44 && head[3] === 0x46 // "%PDF"
  if (isPdf) return 'pdf'
  if (isZip && /\.epub$/i.test(name)) return 'epub'
  if (isZip) {
    // Un EPUB es un ZIP cuyo primer archivo es "mimetype" con "application/epub+zip".
    const text = new TextDecoder().decode(head.slice(30, 120))
    if (text.includes('mimetypeapplication/epub+zip')) return 'epub'
  }
  return null
}

/** "el_principito-v2 (1).epub" → "El principito v2" */
export function titleFromFilename(name: string): string {
  const base = name
    .replace(/\.[^.]+$/, '')
    .replace(/\s*\(\d+\)$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!base) return 'Libro sin título'
  return base.charAt(0).toUpperCase() + base.slice(1)
}

/** Limpia metadatos con espacios raros, saltos de línea o vacíos. */
export function cleanMeta(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const v = value.replace(/\s+/g, ' ').trim()
  return v.length ? v : null
}

/**
 * Muchos PDF traen títulos sin sentido en sus datos ("about:blank", "Microsoft Word - tesis.docx",
 * "Untitled"). Devuelve un título limpio, o null si no sirve y hay que usar el nombre del archivo.
 */
export function usefulTitle(raw: string | null): string | null {
  if (!raw) return null
  let t = raw.replace(/^microsoft (word|powerpoint|excel) - /i, '').replace(/\.(docx?|pdf|odt|rtf|pptx?|txt|tex)$/i, '').trim()
  if (/^(about:blank|untitled|sin t[ií]tulo|document\d*|documento\d*|title|no title|\(anonymous\)|null|undefined)$/i.test(t)) return null
  if (/^[a-z]+:\/\//i.test(t) || /^[\w-]+\.(html?|aspx?)$/i.test(t)) return null
  if (t.length < 2 || !/[\p{L}]/u.test(t)) return null
  return t
}
