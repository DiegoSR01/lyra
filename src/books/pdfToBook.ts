import { blobStore, keys } from '../lib/blobStore'
import { buildEpub } from './epubBuilder'
import { hasReadableText, toBlocks, toChapters, type PageText, type TextRun } from './pdfReflow'
import type { Book } from './repository'

/** Sube este número cuando cambie la conversión, para regenerar los libros ya convertidos. */
export const REFLOW_VERSION = 5

export type ReflowMeta =
  | { version: number; status: 'ok'; pageMap: Record<number, string>; pages: number }
  | { version: number; status: 'scanned' }

const running = new Map<string, Promise<ReflowMeta>>()

/** Devuelve el libro convertido; si aún no existe, lo crea (una sola vez aunque se pida varias). */
export function ensureReflow(book: Pick<Book, 'id' | 'title' | 'author' | 'language'>, onProgress?: (fraction: number) => void): Promise<ReflowMeta> {
  const existing = running.get(book.id)
  if (existing) return existing
  const task = (async () => {
    const cached = await blobStore.get<string>(keys.reflowMeta(book.id)).catch(() => undefined)
    if (cached) {
      const meta = JSON.parse(cached) as ReflowMeta
      if (meta.version === REFLOW_VERSION) return meta
    }
    const file = await blobStore.get(keys.file(book.id))
    if (!file) throw new Error('Archivo no encontrado')
    const meta = await convert(book, file, onProgress)
    await blobStore.put(keys.reflowMeta(book.id), JSON.stringify(meta))
    return meta
  })().finally(() => running.delete(book.id))
  running.set(book.id, task)
  return task
}

async function convert(book: Pick<Book, 'id' | 'title' | 'author' | 'language'>, file: Blob, onProgress?: (f: number) => void): Promise<ReflowMeta> {
  const { pdfjs } = await import('../reader/pdfjs')
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) })
  try {
    const doc = await task.promise
    const pages: PageText[] = []
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n)
      const vp = page.getViewport({ scale: 1 })
      const content = await page.getTextContent()
      const runs: TextRun[] = []
      for (const item of content.items) {
        if (!('str' in item)) continue
        const [a, b, c, d, e, f] = item.transform as number[]
        // Solo texto horizontal: el girado suele ser marca de agua o notas al margen.
        if (Math.abs(b) > 0.01 || Math.abs(c) > 0.01 || a <= 0) continue
        runs.push({ str: item.str, x: e, y: f, width: item.width, fontSize: Math.hypot(c, d) || Math.abs(d) || item.height })
      }
      pages.push({ width: vp.width, height: vp.height, runs })
      page.cleanup()
      onProgress?.(n / doc.numPages)
      // Cede el paso a la interfaz para que nada se trabe mientras convertimos.
      if (n % 5 === 0) await new Promise((r) => setTimeout(r, 0))
    }

    if (!hasReadableText(pages)) return { version: REFLOW_VERSION, status: 'scanned' }

    const outline = await outlinePages(doc).catch(() => [])
    const chapters = toChapters(toBlocks(pages), outline)
    const { epub, pageMap } = await buildEpub({ title: book.title, author: book.author, language: book.language }, chapters)
    await blobStore.put(keys.reflow(book.id), epub)
    await blobStore.delete(keys.locations(`${book.id}~libro`)).catch(() => undefined)
    return { version: REFLOW_VERSION, status: 'ok', pageMap, pages: doc.numPages }
  } finally {
    void task.destroy()
  }
}

type Doc = Awaited<ReturnType<Awaited<typeof import('../reader/pdfjs')>['pdfjs']['getDocument']>['promise']>

/** Solo el primer nivel del índice del PDF, que suele corresponder a los capítulos. */
async function outlinePages(doc: Doc): Promise<{ title: string; page: number }[]> {
  const outline = await doc.getOutline()
  if (!outline) return []
  const out: { title: string; page: number }[] = []
  for (const item of outline) {
    const dest = typeof item.dest === 'string' ? await doc.getDestination(item.dest) : item.dest
    if (!dest?.[0]) continue
    try {
      out.push({ title: item.title.trim(), page: (await doc.getPageIndex(dest[0])) + 1 })
    } catch {
      /* entrada rota */
    }
  }
  return out
}
