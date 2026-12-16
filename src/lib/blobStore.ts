/**
 * Almacén de archivos binarios (libros, portadas, índices de páginas) en IndexedDB.
 * Funciona igual en la web y dentro de la app de Android, y guarda los archivos tal cual:
 * el libro original nunca se modifica (RN-03).
 */
const DB_NAME = 'lyra-files'
const STORE = 'blobs'

let dbPromise: Promise<IDBDatabase> | null = null

function open(): Promise<IDBDatabase> {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  // Pide al sistema que no borre estos datos aunque falte espacio.
  void navigator.storage?.persist?.().catch(() => undefined)
  return dbPromise
}

function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(STORE, mode)
        const req = fn(t.objectStore(STORE))
        t.oncomplete = () => resolve(req.result)
        t.onerror = () => reject(t.error)
        t.onabort = () => reject(t.error)
      }),
  )
}

export const blobStore = {
  put: (key: string, value: Blob | string) => tx('readwrite', (s) => s.put(value, key)).then(() => undefined),
  get: <T = Blob>(key: string) => tx<T | undefined>('readonly', (s) => s.get(key) as IDBRequest<T | undefined>),
  delete: (key: string) => tx('readwrite', (s) => s.delete(key)).then(() => undefined),
}

export const keys = {
  file: (bookId: string) => `file:${bookId}`,
  cover: (bookId: string) => `cover:${bookId}`,
  locations: (bookId: string) => `locations:${bookId}`,
  /** Libro convertido desde PDF y sus datos (hoja → posición). */
  reflow: (bookId: string) => `reflow:${bookId}`,
  reflowMeta: (bookId: string) => `reflow-meta:${bookId}`,
}
