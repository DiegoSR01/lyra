import { useCallback, useEffect, useRef, useState } from 'react'
import { importFile, removeBook, type ImportResult } from '../books/importer'
import type { Book } from '../books/repository'
import { repairStoredMeta } from '../books/repair'
import { getBookRepository } from '../books/store'
import { Cover } from '../components/Cover'
import { Icon } from '../components/Icon'
import { Sheet } from '../components/Sheet'

type DbState = 'loading' | 'ready' | 'error'

interface Props {
  onOpenComfort: () => void
  onOpenBook: (id: string) => void
}

const ACCEPT = '.epub,.pdf,application/epub+zip,application/pdf'

function summarize(results: ImportResult[]): string {
  const added = results.filter((r) => r.status === 'added').length
  const dup = results.filter((r) => r.status === 'duplicate')
  const bad = results.filter((r) => r.status === 'unsupported' || r.status === 'failed').length
  const parts: string[] = []
  if (added) parts.push(added === 1 ? 'Libro añadido' : `${added} libros añadidos`)
  if (dup.length) parts.push(dup.length === 1 ? `Ya tenías «${dup[0].book.title}»` : `${dup.length} ya estaban en tu biblioteca`)
  if (bad) parts.push(bad === 1 ? 'Un archivo no es EPUB ni PDF válido' : `${bad} archivos no se pudieron leer`)
  return parts.join(' · ')
}

export function Library({ onOpenComfort, onOpenBook }: Props) {
  const [db, setDb] = useState<DbState>('loading')
  const [books, setBooks] = useState<Book[]>([])
  const [importing, setImporting] = useState(0)
  const [toast, setToast] = useState<{ text: string; openId?: string } | null>(null)
  const [menuFor, setMenuFor] = useState<Book | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [dragging, setDragging] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  const refresh = useCallback(async () => {
    const repo = await getBookRepository()
    await repairStoredMeta(repo).catch((e) => console.warn('[lyra] reparar datos', e))
    setBooks(await repo.list())
  }, [])

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- carga asíncrona desde SQLite
    refresh()
      .then(() => setDb('ready'))
      .catch((e) => {
        console.error('[lyra] base local', e)
        setDb('error')
      })
  }, [refresh])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 4500)
    return () => clearTimeout(t)
  }, [toast])

  const importFiles = useCallback(
    async (files: File[]) => {
      if (!files.length) return
      setImporting(files.length)
      const repo = await getBookRepository()
      const results: ImportResult[] = []
      for (const f of files) {
        results.push(await importFile(f, repo))
        setImporting((n) => n - 1)
        await refresh() // cada libro aparece en cuanto está listo
      }
      // Los PDF se convierten a libro en segundo plano, para que al abrirlos ya estén listos.
      const pdfs = results.flatMap((r) => (r.status === 'added' && r.book.format === 'pdf' ? [r.book] : []))
      if (pdfs.length)
        void import('../books/pdfToBook').then(async ({ ensureReflow }) => {
          for (const b of pdfs) await ensureReflow(b).catch(() => undefined)
        })
      const single = results.length === 1 ? results[0] : null
      setToast({
        text: summarize(results),
        openId: single && (single.status === 'added' || single.status === 'duplicate') ? single.book.id : undefined,
      })
    },
    [refresh],
  )

  // Arrastrar y soltar (en computadora o tablet)
  useEffect(() => {
    let depth = 0
    const hasFiles = (e: DragEvent) => e.dataTransfer?.types.includes('Files')
    const enter = (e: DragEvent) => {
      if (!hasFiles(e)) return
      depth++
      setDragging(true)
    }
    const leave = () => {
      depth = Math.max(0, depth - 1)
      if (!depth) setDragging(false)
    }
    const over = (e: DragEvent) => hasFiles(e) && e.preventDefault()
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return
      e.preventDefault()
      depth = 0
      setDragging(false)
      void importFiles(Array.from(e.dataTransfer?.files ?? []))
    }
    window.addEventListener('dragenter', enter)
    window.addEventListener('dragleave', leave)
    window.addEventListener('dragover', over)
    window.addEventListener('drop', drop)
    return () => {
      window.removeEventListener('dragenter', enter)
      window.removeEventListener('dragleave', leave)
      window.removeEventListener('dragover', over)
      window.removeEventListener('drop', drop)
    }
  }, [importFiles])

  const pick = () => input.current?.click()

  const openWelcome = async () => {
    const res = await fetch('welcome/bienvenida.epub')
    const file = new File([await res.blob()], 'bienvenida.epub', { type: 'application/epub+zip' })
    const result = await importFile(file, await getBookRepository())
    await refresh()
    if (result.status === 'added' || result.status === 'duplicate') onOpenBook(result.book.id)
  }
  const continueBook = books.find((b) => b.lastReadAt && b.progress < 0.995)

  return (
    <div className="screen">
      <header className="topbar">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">L</span>
          <h1>Mi biblioteca</h1>
        </div>
        <div className="topbar__actions">
          {books.length > 0 && (
            <button className="icon-button" onClick={pick} aria-label="Añadir libros">
              <Icon name="plus" />
            </button>
          )}
          <button className="icon-button" onClick={onOpenComfort} aria-label="Cuidar mi vista">
            <Icon name="sun" />
          </button>
        </div>
      </header>

      <input
        ref={input}
        type="file"
        accept={ACCEPT}
        multiple
        hidden
        onChange={(e) => {
          void importFiles(Array.from(e.target.files ?? []))
          e.target.value = ''
        }}
      />

      {db === 'ready' && books.length === 0 && (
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
          <button className="button button--primary button--large" onClick={pick} disabled={importing > 0}>
            <Icon name="plus" /> Añadir libros
          </button>
          <button className="button button--ghost" onClick={() => void openWelcome()}>
            Leer el libro de bienvenida
          </button>
        </main>
      )}

      {db === 'ready' && books.length > 0 && (
        <main className="library">
          {continueBook && (
            <section className="continue" aria-label="Seguir leyendo">
              <button className="continue__card" onClick={() => onOpenBook(continueBook.id)}>
                <Cover book={continueBook} className="continue__cover" />
                <div className="continue__info">
                  <span className="section-label">Seguir leyendo</span>
                  <strong>{continueBook.title}</strong>
                  {continueBook.author && <span className="continue__author">{continueBook.author}</span>}
                  <div className="progress">
                    <div className="progress__fill" style={{ width: `${Math.round(continueBook.progress * 100)}%` }} />
                  </div>
                  <span className="continue__pct">{Math.round(continueBook.progress * 100)}% leído</span>
                </div>
              </button>
            </section>
          )}

          <h2 className="section-label">Todos mis libros · {books.length}</h2>
          <ul className="grid">
            {books.map((b) => (
              <li key={b.id} className="book">
                <button className="book__open" onClick={() => onOpenBook(b.id)} aria-label={`Abrir ${b.title}`}>
                  <Cover book={b} />
                  {b.progress > 0 && (
                    <span className="book__progress" aria-hidden="true">
                      <span style={{ width: `${Math.round(b.progress * 100)}%` }} />
                    </span>
                  )}
                </button>
                <div className="book__meta">
                  <span className="book__title">{b.title}</span>
                  <div className="book__row">
                    <span className="book__author">{b.author ?? ''}</span>
                    <button className="icon-button icon-button--small" onClick={() => setMenuFor(b)} aria-label={`Opciones de ${b.title}`}>
                      <Icon name="more" size={18} />
                    </button>
                  </div>
                </div>
              </li>
            ))}
            {importing > 0 &&
              Array.from({ length: importing }, (_, i) => (
                <li key={`pending-${i}`} className="book book--pending" aria-label="Añadiendo libro">
                  <div className="cover cover--skeleton" />
                </li>
              ))}
          </ul>
        </main>
      )}

      {db === 'loading' && <main className="empty"><span className="spinner" aria-label="Cargando biblioteca" /></main>}

      <footer className="status" role="status">
        <Icon name="offline" size={16} />
        {importing > 0 && `Añadiendo ${importing === 1 ? 'un libro' : `${importing} libros`}…`}
        {!importing && db === 'loading' && 'Preparando tu biblioteca…'}
        {!importing && db === 'ready' && 'Todo listo para leer sin conexión'}
        {!importing && db === 'error' && 'No pudimos abrir tu biblioteca. Reinicia la app.'}
      </footer>

      <div className={`toast ${toast ? 'toast--visible' : ''}`} role="status" aria-live="polite">
        <span>{toast?.text}</span>
        {toast?.openId && (
          <button className="toast__action" onClick={() => onOpenBook(toast.openId!)}>
            Abrir
          </button>
        )}
      </div>

      {dragging && (
        <div className="dropzone" aria-hidden="true">
          <Icon name="book" size={40} />
          <span>Suelta aquí tus libros</span>
        </div>
      )}

      <Sheet
        open={!!menuFor}
        onClose={() => {
          setMenuFor(null)
          setConfirmDelete(false)
        }}
        title={menuFor?.title ?? ''}
      >
        {menuFor && !confirmDelete && (
          <div className="menu">
            <button className="menu__item" onClick={() => { onOpenBook(menuFor.id); setMenuFor(null) }}>
              <Icon name="book" /> Leer
            </button>
            <button className="menu__item menu__item--danger" onClick={() => setConfirmDelete(true)}>
              <Icon name="trash" /> Quitar de la biblioteca
            </button>
          </div>
        )}
        {menuFor && confirmDelete && (
          <div className="confirm">
            <p>Se quitará el libro junto con tu avance. El archivo original en tu teléfono no se toca.</p>
            <div className="confirm__actions">
              <button className="button button--ghost" onClick={() => setConfirmDelete(false)}>
                Cancelar
              </button>
              <button
                className="button button--danger"
                onClick={async () => {
                  const id = menuFor.id
                  await removeBook(id, await getBookRepository())
                  setMenuFor(null)
                  setConfirmDelete(false)
                  await refresh()
                }}
              >
                Quitar
              </button>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  )
}
