import type { SqlExecutor } from '../db/schema'

export type BookFormat = 'epub' | 'pdf'

export interface Book {
  id: string
  title: string
  author: string | null
  format: BookFormat
  fileHash: string
  hasCover: boolean
  language: string | null
  totalUnits: number
  createdAt: string
  updatedAt: string
  /** Progreso de 0 a 1. */
  progress: number
  locator: string | null
  lastReadAt: string | null
  readingSeconds: number
}

export interface NewBook {
  id: string
  title: string
  author: string | null
  format: BookFormat
  fileHash: string
  hasCover: boolean
  language: string | null
  totalUnits: number
}

interface Row {
  id: string
  title: string
  author: string | null
  format: BookFormat
  file_hash: string
  cover_path: string | null
  language: string | null
  total_units: number
  created_at: string
  updated_at: string
  percentage: number | null
  locator: string | null
  progress_at: string | null
  reading_time_seconds: number | null
}

const SELECT = `
  SELECT b.id, b.title, b.author, b.format, b.file_hash, b.cover_path, b.language, b.total_units,
         b.created_at, b.updated_at, p.percentage, p.locator, p.updated_at AS progress_at, p.reading_time_seconds
  FROM books b LEFT JOIN reading_progress p ON p.book_id = b.id`

const toBook = (r: Row): Book => ({
  id: r.id,
  title: r.title,
  author: r.author,
  format: r.format,
  fileHash: r.file_hash,
  hasCover: !!r.cover_path,
  language: r.language,
  totalUnits: Number(r.total_units ?? 0),
  createdAt: r.created_at,
  updatedAt: r.updated_at,
  progress: Number(r.percentage ?? 0),
  locator: r.locator,
  lastReadAt: r.progress_at,
  readingSeconds: Number(r.reading_time_seconds ?? 0),
})

const now = () => new Date().toISOString()

export function createBookRepository(db: SqlExecutor) {
  return {
    /** Libros ordenados: primero los leídos más recientemente, luego los recién añadidos. */
    async list(): Promise<Book[]> {
      const rows = await db.query<Row>(`${SELECT} ORDER BY COALESCE(p.updated_at, b.created_at) DESC, b.title`)
      return rows.map(toBook)
    },

    async get(id: string): Promise<Book | null> {
      const [row] = await db.query<Row>(`${SELECT} WHERE b.id = ?`, [id])
      return row ? toBook(row) : null
    },

    async findByHash(hash: string): Promise<Book | null> {
      const [row] = await db.query<Row>(`${SELECT} WHERE b.file_hash = ?`, [hash])
      return row ? toBook(row) : null
    },

    async insert(b: NewBook): Promise<void> {
      const t = now()
      await db.run(
        `INSERT INTO books (id, title, author, format, file_path, file_hash, cover_path, language, total_units, index_status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
        [b.id, b.title, b.author, b.format, `idb:file:${b.id}`, b.fileHash, b.hasCover ? `idb:cover:${b.id}` : null, b.language ?? 'es', b.totalUnits, t, t],
      )
    },

    async remove(id: string): Promise<void> {
      await db.run('DELETE FROM books WHERE id = ?', [id])
    },

    async updateMeta(id: string, title: string, author: string | null): Promise<void> {
      await db.run('UPDATE books SET title = ?, author = ?, updated_at = ? WHERE id = ?', [title, author, now(), id])
    },

    async setTotalUnits(id: string, total: number): Promise<void> {
      await db.run('UPDATE books SET total_units = ?, updated_at = ? WHERE id = ?', [total, now(), id])
    },

    /** Guarda dónde va el lector. Se llama con frecuencia; es una sola escritura. */
    async saveProgress(id: string, locator: string, percentage: number): Promise<void> {
      const pct = Math.min(1, Math.max(0, Number.isFinite(percentage) ? percentage : 0))
      await db.run(
        `INSERT INTO reading_progress (book_id, locator, percentage, reading_time_seconds, updated_at)
         VALUES (?, ?, ?, 0, ?)
         ON CONFLICT(book_id) DO UPDATE SET locator = excluded.locator, percentage = excluded.percentage, updated_at = excluded.updated_at`,
        [id, locator, pct, now()],
      )
    },

    async addReadingTime(id: string, seconds: number): Promise<void> {
      if (seconds <= 0) return
      await db.run('UPDATE reading_progress SET reading_time_seconds = reading_time_seconds + ? WHERE book_id = ?', [Math.round(seconds), id])
    },
  }
}

export type BookRepository = ReturnType<typeof createBookRepository>
