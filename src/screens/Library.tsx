import { useEffect, useState } from 'react'
import { Icon } from '../components/Icon'
import { getDatabase } from '../db/database'

type DbState = 'loading' | 'ready' | 'error'

export function Library({ onOpenComfort }: { onOpenComfort: () => void }) {
  const [db, setDb] = useState<DbState>('loading')
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    getDatabase()
      .then(() => setDb('ready'))
      .catch((e) => {
        console.error('[lyra] base local', e)
        setDb('error')
      })
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(t)
  }, [toast])

  return (
    <div className="screen">
      <header className="topbar">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">L</span>
          <h1>Mi biblioteca</h1>
        </div>
        <button className="icon-button" onClick={onOpenComfort} aria-label="Cuidar mi vista">
          <Icon name="sun" />
        </button>
      </header>

      <main className="empty">
        <div className="shelf" aria-hidden="true">
          <span className="spine spine--1" />
          <span className="spine spine--2" />
          <span className="spine spine--3" />
          <span className="spine spine--4" />
          <span className="spine spine--5" />
        </div>
        <h2>Tu estantería te espera</h2>
        <p>Añade tus libros EPUB o PDF y léelos cuando quieras, incluso sin internet.</p>
        <button className="button button--primary button--large" onClick={() => setToast('Muy pronto podrás añadir tus libros desde aquí.')}>
          <Icon name="plus" /> Añadir libros
        </button>
        <button className="button button--ghost" onClick={onOpenComfort}>
          Probar los ambientes de lectura
        </button>
      </main>

      <footer className="status" role="status">
        <Icon name="offline" size={16} />
        {db === 'loading' && 'Preparando tu biblioteca…'}
        {db === 'ready' && 'Todo listo para leer sin conexión'}
        {db === 'error' && 'No pudimos abrir tu biblioteca. Reinicia la app.'}
      </footer>

      <div className={`toast ${toast ? 'toast--visible' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>
    </div>
  )
}
