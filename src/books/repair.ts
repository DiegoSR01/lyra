import { resolveTitleAuthor } from './authors'
import type { BookRepository } from './repository'

const KEY = 'lyra.metafix'
const VERSION = '1'

/**
 * Una sola vez por versión: limpia títulos y autores de libros añadidos antes de que
 * existiera la validación (autores como "SOLIDWORKS", autor pegado al título, etc.).
 */
export async function repairStoredMeta(repo: BookRepository): Promise<void> {
  if (localStorage.getItem(KEY) === VERSION) return
  for (const b of await repo.list()) {
    const fixed = resolveTitleAuthor(b.title, b.author, null)
    if (fixed.title !== b.title || fixed.author !== b.author) await repo.updateMeta(b.id, fixed.title, fixed.author)
  }
  localStorage.setItem(KEY, VERSION)
}
