import { describe, expect, it } from 'vitest'
import initSqlJs from 'sql.js'
import { migrate, SCHEMA_VERSION, type SqlExecutor } from './schema'

async function memoryDb(): Promise<SqlExecutor> {
  const SQL = await initSqlJs()
  const db = new SQL.Database()
  db.exec('PRAGMA foreign_keys = ON;')
  return {
    async execute(sql) {
      db.exec(sql)
    },
    async query(sql, params = []) {
      const stmt = db.prepare(sql)
      stmt.bind(params as never)
      const rows = []
      while (stmt.step()) rows.push(stmt.getAsObject())
      stmt.free()
      return rows as never
    },
  }
}

const now = '2026-12-15T00:00:00Z'

describe('esquema local', () => {
  it('crea todas las tablas y marca la versión', async () => {
    const db = await memoryDb()
    expect(await migrate(db)).toBe(SCHEMA_VERSION)
    const tables = (await db.query<{ name: string }>("SELECT name FROM sqlite_master WHERE type='table'")).map((t) => t.name)
    for (const t of ['books', 'reading_progress', 'annotations', 'tags', 'collections', 'document_chunks', 'sync_outbox']) {
      expect(tables).toContain(t)
    }
    const [{ user_version }] = await db.query<{ user_version: number }>('PRAGMA user_version')
    expect(user_version).toBe(SCHEMA_VERSION)
  })

  it('migrar dos veces no duplica nada', async () => {
    const db = await memoryDb()
    await migrate(db)
    await migrate(db)
    const [{ n }] = await db.query<{ n: number }>('SELECT count(*) AS n FROM collections')
    expect(n).toBe(3)
  })

  it('impide libros duplicados por su firma (RN-04)', async () => {
    const db = await memoryDb()
    await migrate(db)
    const insert = (id: string) =>
      db.execute(
        `INSERT INTO books (id, title, format, file_path, file_hash, created_at, updated_at)
         VALUES ('${id}', 'El libro', 'epub', '/b/${id}', 'abc123', '${now}', '${now}')`,
      )
    await insert('a')
    await expect(insert('b')).rejects.toThrow(/UNIQUE/)
  })

  it('borrar un libro borra su progreso y notas, nunca deja huérfanos', async () => {
    const db = await memoryDb()
    await migrate(db)
    await db.execute(`
      INSERT INTO books (id, title, format, file_path, file_hash, created_at, updated_at)
        VALUES ('b1', 'T', 'pdf', '/x', 'h1', '${now}', '${now}');
      INSERT INTO reading_progress (book_id, locator, updated_at) VALUES ('b1', 'p:3', '${now}');
      INSERT INTO annotations (id, book_id, type, start_locator, created_at, updated_at)
        VALUES ('n1', 'b1', 'highlight', 'p:3', '${now}', '${now}');
      DELETE FROM books WHERE id = 'b1';
    `)
    const [{ p }] = await db.query<{ p: number }>('SELECT count(*) AS p FROM reading_progress')
    const [{ a }] = await db.query<{ a: number }>('SELECT count(*) AS a FROM annotations')
    expect(p + a).toBe(0)
  })

  it('rechaza formatos no soportados', async () => {
    const db = await memoryDb()
    await migrate(db)
    await expect(
      db.execute(
        `INSERT INTO books (id, title, format, file_path, file_hash, created_at, updated_at)
         VALUES ('x', 'T', 'mobi', '/x', 'h', '${now}', '${now}')`,
      ),
    ).rejects.toThrow(/CHECK/)
  })
})
