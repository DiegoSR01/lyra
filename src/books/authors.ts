/**
 * Limpieza de autores y títulos. Los datos internos de muchos PDF y EPUB traen como "autor"
 * el programa que los creó, el usuario de la computadora o textos de relleno.
 * Regla: si no estamos seguros de que es una persona (o un autor real), no mostramos nada.
 */

const NOT_AUTHORS = [
  // Programas y empresas que suelen colarse como autor
  'solidworks', 'autocad', 'autodesk', 'microsoft', 'office', 'word', 'excel', 'powerpoint', 'adobe', 'acrobat', 'distiller',
  'indesign', 'illustrator', 'photoshop', 'quark', 'libreoffice', 'openoffice', 'writer', 'pdf', 'pdfcreator', 'ghostscript',
  'latex', 'pdftex', 'tex', 'calibre', 'sigil', 'pages', 'google', 'docs', 'scanner', 'scan', 'escáner', 'canon', 'epson',
  'xerox', 'ricoh', 'konica', 'brother', 'kyocera', 'hp', 'abbyy', 'finereader', 'nitro', 'foxit', 'smallpdf', 'ilovepdf',
  'wps', 'kingsoft', 'apple', 'quartz', 'cairo', 'skia', 'chrome', 'mozilla', 'prince', 'wkhtmltopdf', 'reportlab', 'itext',
  // Nombres genéricos de cuentas o relleno
  'admin', 'administrator', 'administrador', 'user', 'usuario', 'owner', 'propietario', 'pc', 'windows', 'default', 'guest',
  'invitado', 'unknown', 'desconocido', 'desconocida', 'none', 'null', 'undefined', 'n/a', 'na', 'author', 'autor', 'autora',
  'test', 'prueba', 'sin autor', 'varios', 'various', 'editor', 'staff',
]

const BAD_WORDS = new Set(NOT_AUTHORS)

/** Devuelve el autor solo si parece un nombre real; si no, null. */
export function validAuthor(raw: string | null | undefined): string | null {
  if (!raw) return null
  let a = raw.replace(/\s+/g, ' ').trim()
  a = a.replace(/^(by|por|de|autor(a)?:?)\s+/i, '').replace(/[;,]\s*$/, '').trim()
  if (a.length < 3 || a.length > 80) return null
  if (!/\p{L}/u.test(a)) return null
  if (/[@\\/_|<>{}[\]=+*#]|https?:|www\.|\.(com|org|net|pdf|docx?|exe)\b/i.test(a)) return null
  if ((a.match(/\d/g) ?? []).length > 0 && !/\b(1[0-9]|20)\d{2}\b/.test(a)) return null // dígitos sueltos: códigos, no nombres
  const words = a.toLowerCase().split(/[\s,;&]+/).filter(Boolean)
  if (words.length > 8) return null
  if (words.some((w) => BAD_WORDS.has(w.replace(/[.()]/g, '')))) return null
  if (BAD_WORDS.has(a.toLowerCase())) return null
  // Una sola palabra en minúsculas o en clave ("jsmith", "pc01") es un usuario, no un autor.
  if (words.length === 1 && (a === a.toLowerCase() || /^[A-Z]{1,4}$/.test(a))) return null
  return a
}

const looksLikePersonName = (s: string) => {
  const parts = s.trim().split(/\s+/)
  if (parts.length < 2 || parts.length > 5) return false
  const connectors = new Set(['de', 'del', 'la', 'las', 'los', 'y', 'van', 'von', 'da', 'di', 'le', 'du'])
  return parts.every((p) => connectors.has(p.toLowerCase()) || /^\p{Lu}[\p{L}'’.-]*$/u.test(p)) && validAuthor(s) !== null
}

/**
 * "El tejido del cosmos - Brian Greene.pdf" → título y autor por separado.
 * Solo separa si la parte del autor parece de verdad un nombre de persona.
 */
export function splitTitleAuthor(name: string): { title: string; author: string | null } {
  const base = name.replace(/\.[a-z0-9]{2,5}$/i, '').replace(/_/g, ' ').replace(/\s+/g, ' ').trim()
  const m = base.match(/^(.+?)\s+[-–—]\s+(.+)$/)
  if (m) {
    const [, a, b] = m
    if (looksLikePersonName(b)) return { title: a.trim(), author: b.trim() }
    if (looksLikePersonName(a)) return { title: b.trim(), author: a.trim() }
  }
  return { title: base, author: null }
}

/** Si el título termina (o empieza) con el nombre del autor, lo quita: "El tejido del cosmos Brian Greene". */
export function stripAuthorFromTitle(title: string, author: string | null): string {
  if (!author) return title
  const esc = author.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const cleaned = title
    .replace(new RegExp(`\\s*[-–—,:(]?\\s*${esc}\\s*\\)?\\s*$`, 'i'), '')
    .replace(new RegExp(`^\\s*${esc}\\s*[-–—:.]\\s*`, 'i'), '')
    .trim()
  return cleaned.length >= 2 ? cleaned : title
}

const TITLE_CONNECTORS = new Set([
  'de', 'del', 'la', 'las', 'el', 'los', 'lo', 'y', 'e', 'o', 'u', 'en', 'a', 'al', 'con', 'por', 'para', 'sin', 'sobre', 'un', 'una',
  'of', 'the', 'and', 'in', 'on', 'for', 'to', 'an', 'with', 'by', 'from', 'at',
])

/**
 * Nombres de archivo sin guion: "El tejido del cosmos Brian Greene".
 * Si el título está en estilo oración (minúsculas) y termina con 2 o 3 palabras con mayúscula
 * precedidas por una palabra común en minúscula, esas palabras finales son el autor.
 * Es conservador: ante la duda, no separa.
 */
export function splitTrailingAuthor(name: string): { title: string; author: string | null } {
  const words = name.trim().split(/\s+/)
  for (const n of [3, 2]) {
    if (words.length < n + 2) continue
    const tail = words.slice(-n)
    const before = words[words.length - n - 1]
    const head = words.slice(0, -n)
    const capital = (w: string) => /^\p{Lu}[\p{Ll}'’.-]+$/u.test(w) || /^\p{Lu}\.$/u.test(w)
    if (!tail.every(capital)) continue
    if (!/^\p{Ll}[\p{L}]*[,.;:]?$/u.test(before) || TITLE_CONNECTORS.has(before.toLowerCase().replace(/[,.;:]$/, ''))) continue
    // El título debe ser estilo oración: la mayoría de sus palabras (salvo la primera) en minúscula.
    const lower = head.slice(1).filter((w) => /^\p{Ll}/u.test(w)).length
    if (lower < Math.max(2, Math.ceil((head.length - 1) * 0.6))) continue
    const author = tail.join(' ')
    if (!looksLikePersonName(author)) continue
    return { title: head.join(' ').replace(/[\s,;:-]+$/, ''), author }
  }
  return { title: name, author: null }
}

/**
 * Decide título y autor a partir de los datos internos del archivo y su nombre.
 * Si el autor no es confiable, queda en null (la interfaz no muestra nada).
 */
export function resolveTitleAuthor(rawTitle: string | null, rawAuthor: string | null, fileName: string | null): { title: string; author: string | null } {
  let author = validAuthor(rawAuthor)
  let title = rawTitle
  if (!title && fileName) {
    const base = fileName.replace(/\.[^.]+$/, '').replace(/\s*\(\d+\)$/, '').replace(/_+/g, ' ').replace(/\s+/g, ' ').trim()
    const split = splitTitleAuthor(base)
    title = split.title.replace(/\s+-+\s+|-{2,}/g, ' ').trim()
    author ??= split.author
  }
  if (!title) title = 'Libro sin título'
  if (!author) {
    const dash = splitTitleAuthor(title)
    if (dash.author) ({ title, author } = dash)
  }
  if (!author) {
    const tail = splitTrailingAuthor(title)
    if (tail.author) ({ title, author } = tail)
  }
  title = stripAuthorFromTitle(title, author)
  return { title: title.charAt(0).toUpperCase() + title.slice(1), author }
}
