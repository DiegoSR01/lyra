import initSqlJs from 'sql.js'
import { migrate, type SqlExecutor } from '../db/schema'

/** Base SQLite real (WebAssembly) en memoria para las pruebas. */
export async function memoryDb({ migrated = true } = {}): Promise<SqlExecutor> {
  const SQL = await initSqlJs()
  const db = new SQL.Database()
  db.exec('PRAGMA foreign_keys = ON;')
  const exec: SqlExecutor = {
    async execute(sql) {
      db.exec(sql)
    },
    async run(sql, params = []) {
      db.run(sql, params as never)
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
  if (migrated) await migrate(exec)
  return exec
}
