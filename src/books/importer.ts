import { blobStore, keys } from '../lib/blobStore'
import { sha256Hex } from '../lib/hash'
import { detectFormat } from './format'
import { extractEpub, extractPdf } from './metadata'
import type { Book, BookRepository } from './repository'

export type ImportResult =
  | { status: 'added'; book: Book }
  | { status: 'duplicate'; book: Book; fileName: string }
  | { status: 'unsupported'; fileName: string }
  | { status: 'failed'; fileName: string; error: unknown }

/**
 * Importa un archivo: lo identifica, evita duplicados, extrae portada y datos,
 * y guarda una copia intacta. El libro queda listo para leer al terminar (RN-07).
 */
export async function importFile(file: File, repo: BookRepository): Promise<ImportResult> {
  try {
    const data = await file.arrayBuffer()
    const format = detectFormat(file.name, new Uint8Array(data, 0, Math.min(128, data.byteLength)))
    if (!format) return { status: 'unsupported', fileName: file.name }

    const hash = await sha256Hex(data)
    const existing = await repo.findByHash(hash)
    if (existing) return { status: 'duplicate', book: existing, fileName: file.name }

    const meta = format === 'epub' ? await extractEpub(data, file.name) : await extractPdf(data, file.name)
    const id = crypto.randomUUID()

    await blobStore.put(keys.file(id), new Blob([data], { type: format === 'epub' ? 'application/epub+zip' : 'application/pdf' }))
    if (meta.cover) await blobStore.put(keys.cover(id), meta.cover)

    try {
      await repo.insert({ id, title: meta.title, author: meta.author, format, fileHash: hash, hasCover: !!meta.cover, language: meta.language, totalUnits: meta.totalUnits })
    } catch (err) {
      // No dejamos archivos huérfanos si la base rechaza el libro.
      await blobStore.delete(keys.file(id)).catch(() => undefined)
      await blobStore.delete(keys.cover(id)).catch(() => undefined)
      throw err
    }
    const book = await repo.get(id)
    return { status: 'added', book: book! }
  } catch (error) {
    console.error('[lyra] importación', file.name, error)
    return { status: 'failed', fileName: file.name, error }
  }
}

export async function removeBook(id: string, repo: BookRepository) {
  await repo.remove(id)
  await Promise.all([keys.file(id), keys.cover(id), keys.locations(id), keys.locations(`${id}~libro`), keys.reflow(id), keys.reflowMeta(id)].map((k) => blobStore.delete(k).catch(() => undefined)))
}
