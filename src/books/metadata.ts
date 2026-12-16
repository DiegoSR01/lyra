import { cleanMeta, titleFromFilename, usefulTitle } from './format'

export interface ExtractedMeta {
  title: string
  author: string | null
  language: string | null
  cover: Blob | null
  totalUnits: number
}

const COVER_WIDTH = 360

/** Reduce la portada a un tamaño ligero para que la estantería cargue al instante. */
async function shrink(source: CanvasImageSource & { width: number; height: number }): Promise<Blob | null> {
  const scale = Math.min(1, COVER_WIDTH / source.width)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(source.width * scale)
  canvas.height = Math.round(source.height * scale)
  canvas.getContext('2d')?.drawImage(source, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.85))
}

export async function extractEpub(data: ArrayBuffer, fileName: string): Promise<ExtractedMeta> {
  const { default: ePub } = await import('epubjs')
  const book = ePub(data.slice(0))
  try {
    const meta = await book.loaded.metadata
    let cover: Blob | null = null
    try {
      const url = await book.coverUrl()
      if (url) {
        const img = new Image()
        img.src = url
        await img.decode()
        cover = await shrink(img)
      }
    } catch {
      /* libro sin portada: dibujaremos una */
    }
    return {
      title: usefulTitle(cleanMeta(meta.title)) ?? titleFromFilename(fileName),
      author: cleanMeta(meta.creator),
      language: cleanMeta(meta.language),
      cover,
      totalUnits: 0,
    }
  } finally {
    book.destroy()
  }
}

export async function extractPdf(data: ArrayBuffer, fileName: string): Promise<ExtractedMeta> {
  const { pdfjs } = await import('../reader/pdfjs')
  const task = pdfjs.getDocument({ data: new Uint8Array(data.slice(0)) })
  const doc = await task.promise
  try {
    const { info } = (await doc.getMetadata()) as { info: Record<string, unknown> }
    const page = await doc.getPage(1)
    const base = page.getViewport({ scale: 1 })
    const viewport = page.getViewport({ scale: COVER_WIDTH / base.width })
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(viewport.width)
    canvas.height = Math.round(viewport.height)
    await page.render({ canvas, viewport }).promise
    const cover = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', 0.85))
    return {
      title: usefulTitle(cleanMeta(info?.Title)) ?? titleFromFilename(fileName),
      author: cleanMeta(info?.Author),
      language: cleanMeta(info?.Language),
      cover,
      totalUnits: doc.numPages,
    }
  } finally {
    void task.destroy()
  }
}
