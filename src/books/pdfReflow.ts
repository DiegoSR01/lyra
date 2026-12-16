/**
 * Convierte el texto de un PDF (con letras, tamaños y márgenes de cualquier origen)
 * en un libro limpio: capítulos, títulos y párrafos, sin encabezados ni números de página.
 * Es lógica pura para poder probarla sin navegador.
 */

export interface TextRun {
  str: string
  /** Posición desde la izquierda y desde abajo, en puntos del PDF. */
  x: number
  y: number
  width: number
  fontSize: number
  bold?: boolean
}

export interface PageText {
  width: number
  height: number
  runs: TextRun[]
}

export type Block =
  | { kind: 'heading'; level: 1 | 2 | 3; text: string; page: number }
  | { kind: 'paragraph'; text: string; page: number }
  | { kind: 'pagemark'; page: number }

export interface Chapter {
  title: string
  blocks: Block[]
}

interface Line {
  text: string
  x: number
  y: number
  right: number
  size: number
  bold: boolean
  page: number
  pageWidth: number
  pageHeight: number
}

const norm = (s: string) => s.replace(/\s+/g, ' ').trim()

/**
 * Busca un pasillo vertical vacío cerca del centro: señal de que la hoja está a dos columnas
 * (artículos, revistas). Devuelve la x donde cortar, o null si es a una columna.
 */
export function findGutter(page: PageText): number | null {
  const runs = page.runs.filter((r) => r.str.trim())
  if (runs.length < 20) return null
  let best: { x: number; crossing: number } | null = null
  for (let x = page.width * 0.35; x <= page.width * 0.65; x += 2) {
    const crossing = runs.filter((r) => r.x < x && r.x + r.width > x).length
    if (!best || crossing < best.crossing) best = { x, crossing }
  }
  if (!best || best.crossing > Math.max(2, runs.length * 0.03)) return null
  const chars = (side: (r: TextRun) => boolean) => runs.filter(side).reduce((n, r) => n + r.str.length, 0)
  const left = chars((r) => r.x + r.width <= best!.x)
  const right = chars((r) => r.x >= best!.x)
  const total = left + right
  return left > total * 0.25 && right > total * 0.25 ? best.x : null
}

/** Junta los fragmentos de texto que están a la misma altura en una línea (columna por columna). */
export function toLines(page: PageText, pageNumber: number): Line[] {
  const gutter = findGutter(page)
  if (gutter !== null) {
    // Los títulos que cruzan el pasillo van primero; luego la columna izquierda y después la derecha.
    const spanning = page.runs.filter((r) => r.x < gutter && r.x + r.width > gutter)
    const left = page.runs.filter((r) => r.x + r.width <= gutter)
    const right = page.runs.filter((r) => r.x >= gutter)
    return [spanning, left, right].flatMap((runs) => linesOf({ ...page, runs }, pageNumber))
  }
  return linesOf(page, pageNumber)
}

function linesOf(page: PageText, pageNumber: number): Line[] {
  const runs = page.runs.filter((r) => r.str.trim() || r.str === ' ').slice()
  // De arriba hacia abajo, y de izquierda a derecha.
  runs.sort((a, b) => b.y - a.y || a.x - b.x)
  const lines: Line[] = []
  let cur: TextRun[] = []
  const flush = () => {
    if (!cur.length) return
    cur.sort((a, b) => a.x - b.x)
    let text = ''
    let lastEnd = -Infinity
    for (const r of cur) {
      // Espacio si hay hueco visible entre fragmentos y ninguno de los dos lo trae.
      const gap = r.x - lastEnd
      if (text && gap > r.fontSize * 0.2 && !text.endsWith(' ') && !r.str.startsWith(' ')) text += ' '
      text += r.str
      lastEnd = r.x + r.width
    }
    const sizes = cur.filter((r) => r.str.trim()).map((r) => r.fontSize)
    const size = sizes.length ? Math.max(...sizes) : cur[0].fontSize
    const t = norm(text)
    if (t)
      lines.push({
        text: t,
        x: cur[0].x,
        y: cur[0].y,
        right: lastEnd,
        size: Math.round(size * 10) / 10,
        bold: cur.filter((r) => r.str.trim()).every((r) => r.bold),
        page: pageNumber,
        pageWidth: page.width,
        pageHeight: page.height,
      })
    cur = []
  }
  for (const r of runs) {
    if (cur.length && Math.abs(cur[0].y - r.y) > Math.max(2, Math.min(cur[0].fontSize, r.fontSize) * 0.45)) flush()
    cur.push(r)
  }
  flush()
  return lines
}

/** Tamaño de letra del cuerpo del texto: el más usado, contando caracteres. */
export function bodySize(lines: Line[]): number {
  const count = new Map<number, number>()
  for (const l of lines) count.set(l.size, (count.get(l.size) ?? 0) + l.text.length)
  let best = 10
  let max = -1
  for (const [size, n] of count) if (n > max) [best, max] = [size, n]
  return best
}

const signature = (s: string) => s.toLowerCase().replace(/\d+/g, '#').replace(/\s+/g, ' ').trim()
const isPageNumber = (s: string) => /^(p[áa]g(\.|ina)?\s*)?[-–—]?\s*(\d{1,4}|[ivxlcdm]{1,6})\s*[-–—]?(\s*(de|of|\/)\s*\d{1,4})?$/i.test(s.trim())

/**
 * Quita lo que no es parte de la lectura: números de página y encabezados o pies
 * que se repiten en muchas hojas (título del libro, nombre del autor, etc.).
 */
export function stripFurniture(pages: Line[][]): Line[][] {
  const edge = (l: Line) => l.y > l.pageHeight * 0.935 || l.y < l.pageHeight * 0.065
  const seen = new Map<string, number>()
  for (const lines of pages) {
    const sigs = new Set(lines.filter(edge).map((l) => signature(l.text)))
    for (const s of sigs) seen.set(s, (seen.get(s) ?? 0) + 1)
  }
  const minRepeats = Math.max(3, Math.ceil(pages.length * 0.25))
  return pages.map((lines) =>
    lines.filter((l) => {
      if (!edge(l)) return true
      if (isPageNumber(l.text)) return false
      return (seen.get(signature(l.text)) ?? 0) < minRepeats
    }),
  )
}

const endsSentence = (s: string) => /[.!?:;»"”)\]…]$/.test(s)
const startsLower = (s: string) => /^[a-záéíóúñü]/.test(s)

/** Une "pala-" + "bra" en "palabra", pero respeta guiones reales como "socio-cultural". */
function joinLines(a: string, b: string): string {
  // Guion normal, guion tipográfico (U+2010) o guion "suave" (U+00AD) al final de la línea.
  if (/[a-záéíóúñü][-‐­]$/i.test(a) && startsLower(b)) return a.slice(0, -1) + b
  return `${a} ${b}`
}

export function toBlocks(pages: PageText[]): Block[] {
  const lineSets = stripFurniture(pages.map((p, i) => toLines(p, i + 1)))
  const all = lineSets.flat()
  if (!all.length) return []
  const body = bodySize(all)

  // Interlineado típico del cuerpo, para saber cuándo empieza otro párrafo.
  const gaps: number[] = []
  for (const lines of lineSets)
    for (let i = 1; i < lines.length; i++) {
      const g = lines[i - 1].y - lines[i].y
      if (g > 0 && Math.abs(lines[i].size - body) < 0.6 && Math.abs(lines[i - 1].size - body) < 0.6) gaps.push(g)
    }
  gaps.sort((a, b) => a - b)
  const leading = gaps.length ? gaps[Math.floor(gaps.length / 2)] : body * 1.3

  // Margen izquierdo habitual para detectar sangrías.
  const lefts = all.filter((l) => Math.abs(l.size - body) < 0.6).map((l) => Math.round(l.x))
  const leftCount = new Map<number, number>()
  for (const x of lefts) leftCount.set(x, (leftCount.get(x) ?? 0) + 1)
  const margin = [...leftCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0

  // Niveles de título según cuánto más grande es la letra que el cuerpo.
  const headingSizes = [...new Set(all.filter((l) => l.size >= body * 1.18 && l.text.length < 120).map((l) => l.size))].sort((a, b) => b - a)
  const levelOf = (size: number): 1 | 2 | 3 => {
    const i = headingSizes.indexOf(size)
    return (i <= 0 ? 1 : i === 1 ? 2 : 3) as 1 | 2 | 3
  }

  const blocks: Block[] = []
  let para: { text: string; page: number; last: Line } | null = null
  const endPara = () => {
    if (para) blocks.push({ kind: 'paragraph', text: para.text, page: para.page })
    para = null
  }

  // La marca de hoja se coloca justo antes del primer bloque que empieza en esa hoja.
  let pendingMark: number | null = null
  const flushMark = () => {
    if (pendingMark !== null) blocks.push({ kind: 'pagemark', page: pendingMark })
    pendingMark = null
  }

  for (const lines of lineSets) {
    if (lines[0]) pendingMark = lines[0].page
    lines.forEach((line, i) => {
      const prev = lines[i - 1]
      const isHeading =
        (line.size >= body * 1.18 && line.text.length < 120) ||
        (line.bold && line.text.length < 80 && !endsSentence(line.text) && (!prev || prev.y - line.y > leading * 1.4))
      if (isHeading) {
        endPara()
        flushMark()
        const level = line.size >= body * 1.18 ? levelOf(line.size) : 3
        const last = blocks[blocks.length - 1]
        // Un título partido en dos líneas se une.
        if (last?.kind === 'heading' && last.level === level && prev && prev.size === line.size && prev.y - line.y < line.size * 2) {
          last.text = `${last.text} ${line.text}`
        } else blocks.push({ kind: 'heading', level, text: line.text, page: line.page })
        return
      }
      if (para) {
        const p = para as { text: string; page: number; last: Line }
        const samePage = p.last.page === line.page
        const gap = samePage ? p.last.y - line.y : leading
        const indented = line.x - margin > body * 0.8 && line.x - margin < line.pageWidth * 0.25
        const prevShort = p.last.right < p.last.pageWidth * 0.7 && endsSentence(p.last.text)
        const newPara = gap > leading * 1.45 || (indented && endsSentence(p.last.text)) || (prevShort && !startsLower(line.text))
        // Entre hojas, el párrafo continúa si la frase quedó a medias.
        const continues = !samePage && !endsSentence(p.last.text)
        if (!continues && newPara) endPara()
      }
      if (para) {
        const p = para as { text: string; page: number; last: Line }
        p.text = joinLines(p.text, line.text)
        p.last = line
      } else {
        flushMark()
        para = { text: line.text, page: line.page, last: line }
      }
    })
  }
  endPara()
  flushMark()
  return blocks
}

/**
 * Agrupa en capítulos. Usa el índice del PDF si lo hay; si no, los títulos grandes;
 * y si el documento no tiene títulos, lo divide en partes de unas 12 páginas.
 */
export function toChapters(blocks: Block[], outline: { title: string; page: number }[] = []): Chapter[] {
  const chapters: Chapter[] = []
  const content = blocks.filter((b) => b.kind !== 'pagemark')
  if (!content.length) return []

  const starts = outline
    .filter((o) => o.page >= 1)
    .sort((a, b) => a.page - b.page)
    .filter((o, i, arr) => i === 0 || o.page !== arr[i - 1].page)

  if (starts.length >= 2) {
    let ci = -1
    for (const b of blocks) {
      while (ci + 1 < starts.length && b.page >= starts[ci + 1].page) {
        ci++
        chapters.push({ title: starts[ci].title, blocks: [] })
      }
      if (ci < 0) {
        if (!chapters.length) chapters.push({ title: 'Inicio', blocks: [] })
        chapters[0].blocks.push(b)
      } else chapters[chapters.length - 1].blocks.push(b)
    }
    return chapters.filter((c) => c.blocks.some((b) => b.kind !== 'pagemark'))
  }

  const hasH1 = content.filter((b) => b.kind === 'heading' && b.level === 1).length >= 2
  if (hasH1) {
    for (const b of blocks) {
      if (b.kind === 'heading' && b.level === 1) chapters.push({ title: b.text, blocks: [b] })
      else {
        if (!chapters.length) chapters.push({ title: 'Inicio', blocks: [] })
        chapters[chapters.length - 1].blocks.push(b)
      }
    }
    return chapters.filter((c) => c.blocks.some((b) => b.kind !== 'pagemark'))
  }

  const PAGES = 12
  for (const b of blocks) {
    const part = Math.floor((b.page - 1) / PAGES)
    while (chapters.length <= part) chapters.push({ title: `Parte ${chapters.length + 1}`, blocks: [] })
    chapters[part].blocks.push(b)
  }
  return chapters.filter((c) => c.blocks.some((b) => b.kind !== 'pagemark'))
}

/** ¿Tiene texto real o es un escaneo (solo imágenes)? */
export function hasReadableText(pages: PageText[]): boolean {
  const chars = pages.reduce((n, p) => n + p.runs.reduce((m, r) => m + r.str.trim().length, 0), 0)
  return chars >= Math.max(200, pages.length * 40)
}
