/**
 * Esquema local de Lyra. Cada migración se aplica una sola vez y en orden;
 * la versión actual vive en `PRAGMA user_version`, así que la base se actualiza sola.
 */
export const MIGRATIONS: string[] = [
  /* v1: esquema inicial (sección 8 de la especificación) */ `
  CREATE TABLE IF NOT EXISTS books (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    author TEXT,
    format TEXT CHECK(format IN ('epub', 'pdf')) NOT NULL,
    file_path TEXT NOT NULL,
    file_hash TEXT UNIQUE NOT NULL,
    cover_path TEXT,
    language TEXT DEFAULT 'es',
    total_units INTEGER DEFAULT 0,
    index_status TEXT CHECK(index_status IN ('pending', 'processing', 'completed', 'failed')) DEFAULT 'pending',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS reading_progress (
    book_id TEXT PRIMARY KEY REFERENCES books(id) ON DELETE CASCADE,
    locator TEXT NOT NULL,
    percentage REAL DEFAULT 0.0,
    reading_time_seconds INTEGER DEFAULT 0,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS annotations (
    id TEXT PRIMARY KEY,
    book_id TEXT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    type TEXT CHECK(type IN ('highlight', 'note', 'bookmark')) NOT NULL,
    start_locator TEXT NOT NULL,
    end_locator TEXT,
    selected_text TEXT,
    note_content TEXT,
    color TEXT DEFAULT '#FDE047',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_annotations_book ON annotations(book_id) WHERE deleted_at IS NULL;

  CREATE TABLE IF NOT EXISTS tags (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL
  );

  CREATE TABLE IF NOT EXISTS annotation_tags (
    annotation_id TEXT NOT NULL REFERENCES annotations(id) ON DELETE CASCADE,
    tag_id TEXT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (annotation_id, tag_id)
  );

  CREATE TABLE IF NOT EXISTS collections (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS book_collections (
    book_id TEXT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    collection_id TEXT NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
    PRIMARY KEY (book_id, collection_id)
  );

  CREATE TABLE IF NOT EXISTS document_chunks (
    id TEXT PRIMARY KEY,
    book_id TEXT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    chunk_index INTEGER NOT NULL,
    locator TEXT NOT NULL,
    content TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_chunks_book ON document_chunks(book_id, chunk_index);

  CREATE TABLE IF NOT EXISTS sync_outbox (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    operation TEXT CHECK(operation IN ('upsert', 'delete')) NOT NULL,
    payload TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  INSERT OR IGNORE INTO collections (id, name, created_at) VALUES
    ('reading-now', 'Leyendo ahora', datetime('now')),
    ('favorites', 'Favoritos', datetime('now')),
    ('to-study', 'Para estudiar', datetime('now'));
  `,
]

export const SCHEMA_VERSION = MIGRATIONS.length

/** Mínimo que necesitamos de cualquier motor SQLite (nativo, web o de pruebas). */
export interface SqlExecutor {
  /** Ejecuta uno o varios enunciados sin parámetros (migraciones). */
  execute(sql: string): Promise<void>
  /** Ejecuta un enunciado con parámetros (?), seguro ante comillas y textos raros. */
  run(sql: string, params?: unknown[]): Promise<void>
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>
}

export async function migrate(db: SqlExecutor): Promise<number> {
  const [row] = await db.query<{ user_version: number }>('PRAGMA user_version;')
  const current = Number(row?.user_version ?? 0)
  for (let v = current; v < MIGRATIONS.length; v++) {
    // Cada migración es atómica: o se aplica entera o no se aplica.
    await db.execute(`BEGIN;\n${MIGRATIONS[v]}\nPRAGMA user_version = ${v + 1};\nCOMMIT;`)
  }
  return MIGRATIONS.length
}
