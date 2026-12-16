import { Capacitor } from '@capacitor/core'
import { migrate, type SqlExecutor } from './schema'

const DB_NAME = 'lyra'

let ready: Promise<SqlExecutor> | null = null

/**
 * Abre (una sola vez) la base local y la deja al día. Se carga bajo demanda para que
 * el primer cuadro de la app no espere a SQLite.
 *  - Android/iOS: SQLite nativo en modo WAL.
 *  - Web (demo): el mismo SQLite compilado a WebAssembly, guardado en IndexedDB.
 */
export function getDatabase(): Promise<SqlExecutor> {
  ready ??= open().catch((err) => {
    ready = null // permite reintentar si algo falló
    throw err
  })
  return ready
}

async function open(): Promise<SqlExecutor> {
  const { CapacitorSQLite, SQLiteConnection } = await import('@capacitor-community/sqlite')
  const sqlite = new SQLiteConnection(CapacitorSQLite)
  const isWeb = Capacitor.getPlatform() === 'web'

  if (isWeb) {
    const { defineCustomElements } = await import('jeep-sqlite/loader')
    defineCustomElements(window)
    if (!document.querySelector('jeep-sqlite')) {
      const el = document.createElement('jeep-sqlite')
      el.setAttribute('autoSave', 'true')
      el.setAttribute('wasmPath', 'assets')
      document.body.appendChild(el)
    }
    await customElements.whenDefined('jeep-sqlite')
    await sqlite.initWebStore()
  }

  await sqlite.checkConnectionsConsistency().catch(() => undefined)
  const exists = (await sqlite.isConnection(DB_NAME, false)).result
  const conn = exists
    ? await sqlite.retrieveConnection(DB_NAME, false)
    : await sqlite.createConnection(DB_NAME, false, 'no-encryption', 1, false)
  await conn.open()

  if (!isWeb) await conn.query('PRAGMA journal_mode = WAL;')
  await conn.execute('PRAGMA foreign_keys = ON;', false)

  const db: SqlExecutor = {
    async execute(sql) {
      await conn.execute(sql, false)
      if (isWeb) await sqlite.saveToStore(DB_NAME)
    },
    async run(sql, params = []) {
      await conn.run(sql, params, false)
      if (isWeb) await sqlite.saveToStore(DB_NAME)
    },
    async query(sql, params = []) {
      const res = await conn.query(sql, params)
      return (res.values ?? []) as never
    },
  }

  await migrate(db)
  return db
}
