import { useCallback, useEffect, useRef, useState } from 'react'
import { ensureReflow, type ReflowMeta } from '../books/pdfToBook'
import { getBookRepository } from '../books/store'
import type { Book } from '../books/repository'
import { Icon } from '../components/Icon'
import { Sheet } from '../components/Sheet'
import { blobStore, keys } from '../lib/blobStore'
import { playBookOpen, playPageTurn } from '../lib/sounds'
import { useLatest } from '../lib/useLatest'
import { useComfort } from '../theme/context'
import { EpubView } from './EpubView'
import { PdfView } from './PdfView'
import { activity, initialTimer, needsBreak, snooze, tick, tookBreak, type TimerState } from './readingTimer'
import { pageLocatorToBook, toOriginalPage } from './locators'
import type { LocationInfo, ReaderControls } from './types'

const SAVE_DELAY_MS = 400
const TICK_MS = 5_000

interface Props {
  bookId: string
  onClose: () => void
  onOpenComfort: () => void
}

export function ReaderScreen({ bookId, onClose, onOpenComfort }: Props) {
  const { settings } = useComfort()
  const [book, setBook] = useState<Book | null>(null)
  const [file, setFile] = useState<Blob | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [controls, setControls] = useState<ReaderControls | null>(null)
  const [location, setLocation] = useState<LocationInfo | null>(null)
  const [chrome, setChrome] = useState(true)
  const [tocOpen, setTocOpen] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [cropMargins, setCropMargins] = useState(true)
  const [showBreak, setShowBreak] = useState(false)
  // PDF: "libro" (texto convertido con el estilo de Lyra) u "original" (la hoja tal cual).
  const modeKey = `lyra.pdfmode.${bookId}`
  const [pdfMode, setPdfMode] = useState<'book' | 'original'>(() => (localStorage.getItem(modeKey) === 'original' ? 'original' : 'book'))
  const [reflow, setReflow] = useState<{ file: Blob; meta: Extract<ReflowMeta, { status: 'ok' }> } | null>(null)
  const [preparing, setPreparing] = useState<number | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  /** Dónde abrir la vista actual (al cambiar entre libro y original se traduce la posición). */
  const [startAt, setStartAt] = useState<string | null | undefined>(undefined)
  const timer = useRef<TimerState>(initialTimer(0))
  const soundsRef = useLatest(settings.pageSounds)

  // Pantalla completa: escondemos la barra de estado de Android mientras se lee.
  useEffect(() => {
    let restore: (() => void) | undefined
    ;(async () => {
      const { Capacitor } = await import('@capacitor/core')
      if (!Capacitor.isNativePlatform()) return
      const { StatusBar } = await import('@capacitor/status-bar')
      await StatusBar.hide()
      restore = () => void StatusBar.show()
    })().catch(() => undefined)
    return () => restore?.()
  }, [])

  // Cargar libro y archivo
  useEffect(() => {
    let alive = true
    ;(async () => {
      const repo = await getBookRepository()
      const b = await repo.get(bookId)
      const f = await blobStore.get(keys.file(bookId))
      if (!alive) return
      if (!b || !f) return setError('No encontramos este libro en tu biblioteca.')
      setBook(b)
      setFile(f)
      if (soundsRef.current) playBookOpen()
    })().catch(() => alive && setError('No pudimos abrir este libro.'))
    return () => {
      alive = false
    }
  }, [bookId, soundsRef])

  // Convertir el PDF en libro (una sola vez; queda guardado para las siguientes).
  useEffect(() => {
    if (book?.format !== 'pdf' || pdfMode !== 'book' || reflow) return
    let alive = true
    // oxlint-disable-next-line react/set-state-in-effect -- muestra el aviso mientras convierte
    setPreparing(0)
    ensureReflow(book, (f) => alive && setPreparing(f))
      .then(async (meta) => {
        if (!alive) return
        if (meta.status === 'scanned') {
          setPdfMode('original')
          setNotice('Este PDF es una imagen escaneada, así que lo mostramos tal cual.')
          return
        }
        const f = await blobStore.get(keys.reflow(book.id))
        if (alive && f) setReflow({ file: f, meta })
      })
      .catch((err) => {
        console.error('[lyra] conversión', err)
        if (!alive) return
        setPdfMode('original')
        setNotice('No pudimos convertir este PDF; lo mostramos tal cual.')
      })
      .finally(() => alive && setPreparing(null))
    return () => {
      alive = false
    }
  }, [book, pdfMode, reflow])

  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(null), 5000)
    return () => clearTimeout(t)
  }, [notice])

  const switchPdfMode = () => {
    const next = pdfMode === 'book' ? 'original' : 'book'
    const loc = location
    if (next === 'original') setStartAt(loc ? toOriginalPage(loc.locator, loc.progress, book?.totalUnits ?? 1, reflow?.meta.pageMap) : null)
    else setStartAt(loc ? loc.locator : null) // se traduce al abrir el libro convertido
    localStorage.setItem(modeKey, next)
    setLocation(null)
    setControls(null)
    setPdfMode(next)
  }

  // Los controles se ocultan solos para dejar solo el texto.
  useEffect(() => {
    if (!chrome || tocOpen) return
    const t = setTimeout(() => setChrome(false), 4000)
    return () => clearTimeout(t)
  }, [chrome, tocOpen])

  // Al pasar de página, los controles se apartan para dejar solo el texto.
  const onLocation = useCallback((info: LocationInfo) => {
    setLocation((prev) => {
      if (prev && prev.locator !== info.locator) setChrome(false)
      return info
    })
  }, [])

  // Guardado automático y continuo de la posición (RN-08).
  const pending = useRef<LocationInfo | null>(null)
  useEffect(() => {
    if (!location) return
    pending.current = location
    const t = setTimeout(() => {
      const loc = pending.current
      pending.current = null
      if (loc) void getBookRepository().then((r) => r.saveProgress(bookId, loc.locator, loc.progress))
    }, SAVE_DELAY_MS)
    return () => clearTimeout(t)
  }, [location, bookId])
  useEffect(
    () => () => {
      const loc = pending.current
      if (loc) void getBookRepository().then((r) => r.saveProgress(bookId, loc.locator, loc.progress))
    },
    [bookId],
  )

  // Tiempo de lectura y recordatorio de descanso
  useEffect(() => {
    let last = Date.now()
    timer.current = activity(timer.current, last)
    let unsaved = 0
    const t = setInterval(() => {
      const now = Date.now()
      const before = timer.current.activeMs
      timer.current = tick(timer.current, now, now - last, document.visibilityState === 'visible')
      unsaved += timer.current.activeMs - before
      last = now
      if (needsBreak(timer.current, settings.breakReminderMinutes)) setShowBreak(true)
      if (unsaved >= 30_000) {
        const secs = unsaved / 1000
        unsaved = 0
        void getBookRepository().then((r) => r.addReadingTime(bookId, secs))
      }
    }, TICK_MS)
    return () => {
      clearInterval(t)
      if (unsaved > 0) void getBookRepository().then((r) => r.addReadingTime(bookId, unsaved / 1000))
    }
  }, [bookId, settings.breakReminderMinutes])

  const onActivity = useCallback(() => {
    timer.current = activity(timer.current, Date.now())
  }, [])
  const onToggleChrome = useCallback(() => setChrome((c) => !c), [])
  const onPageTurn = useCallback(
    (dir: 'next' | 'prev') => {
      if (soundsRef.current) playPageTurn(dir)
    },
    [soundsRef],
  )
  const onError = useCallback((err: unknown) => {
    console.error('[lyra] lector', err)
    setError('Este archivo parece dañado o no se puede leer.')
  }, [])

  const startLocator = startAt === undefined ? (book?.locator ?? null) : startAt
  const viewProps = {
    file: file!,
    bookId,
    initialLocator: startLocator,
    onReady: setControls,
    onLocation,
    onToggleChrome,
    onActivity,
    onPageTurn,
    onError,
  }

  const isTextView = book?.format === 'epub' || (book?.format === 'pdf' && pdfMode === 'book')
  const pct = Math.round((location?.progress ?? book?.progress ?? 0) * 100)

  return (
    <div className={`reader ${chrome ? 'reader--chrome' : ''}`}>
      <header className="reader__top">
        <button className="icon-button" onClick={onClose} aria-label="Volver a la biblioteca">
          <Icon name="back" />
        </button>
        <div className="reader__title">
          <strong>{book?.title ?? ''}</strong>
          {book?.author && <span>{book.author}</span>}
        </div>
        {book?.format === 'pdf' && (
          <button
            className="icon-button"
            onClick={switchPdfMode}
            aria-label={pdfMode === 'book' ? 'Ver página original' : 'Ver como libro'}
            title={pdfMode === 'book' ? 'Ver página original' : 'Ver como libro'}
          >
            <Icon name={pdfMode === 'book' ? 'file' : 'book'} />
          </button>
        )}
        {book?.format === 'pdf' && pdfMode === 'original' && (
          <>
            <button
              className={`icon-button ${cropMargins ? 'icon-button--active' : ''}`}
              onClick={() => setCropMargins((c) => !c)}
              aria-label="Recortar márgenes"
              aria-pressed={cropMargins}
            >
              <Icon name="crop" />
            </button>
            <button className="icon-button" onClick={() => setZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))} aria-label="Alejar" disabled={zoom <= 1}>
              <Icon name="minus" />
            </button>
            <button className="icon-button" onClick={() => setZoom((z) => Math.min(3, z + 0.25))} aria-label="Acercar" disabled={zoom >= 3}>
              <Icon name="plus" />
            </button>
          </>
        )}
        <button className="icon-button" onClick={() => setTocOpen(true)} aria-label="Capítulos" disabled={!controls?.toc.length}>
          <Icon name="list" />
        </button>
        <button className="icon-button" onClick={onOpenComfort} aria-label="Cuidar mi vista">
          <Icon name="sun" />
        </button>
      </header>

      <main className={`reader__page reader__page--${isTextView ? 'epub' : 'pdf'}`} style={{ maxWidth: isTextView ? `calc(${settings.maxWidth}px + 48px)` : undefined }}>
        {error && (
          <div className="reader__message">
            <p>{error}</p>
            <button className="button button--primary" onClick={onClose}>
              Volver a la biblioteca
            </button>
          </div>
        )}
        {!error && !file && <div className="reader__message"><span className="spinner" aria-label="Abriendo libro" /></div>}
        {!error && file && book?.format === 'epub' && <EpubView {...viewProps} />}
        {!error && file && book?.format === 'pdf' && pdfMode === 'book' && reflow && (
          <EpubView
            key="libro"
            {...viewProps}
            file={reflow.file}
            bookId={`${bookId}~libro`}
            initialLocator={pageLocatorToBook(startLocator, reflow.meta.pageMap)}
          />
        )}
        {!error && file && book?.format === 'pdf' && pdfMode === 'original' && (
          <PdfView
            key="original"
            {...viewProps}
            initialLocator={toOriginalPage(startLocator, book.progress, book.totalUnits, null)}
            zoom={zoom}
            cropMargins={cropMargins}
          />
        )}
        {!error && preparing !== null && pdfMode === 'book' && !reflow && (
          <div className="reader__message">
            <span className="spinner" aria-hidden="true" />
            <p>Preparando tu libro para leerlo cómodo…</p>
            <div className="progress progress--small" role="progressbar" aria-valuenow={Math.round(preparing * 100)} aria-valuemin={0} aria-valuemax={100}>
              <div className="progress__fill" style={{ width: `${Math.round(preparing * 100)}%` }} />
            </div>
          </div>
        )}
      </main>

      <footer className="reader__bottom">
        <span className="reader__label">{location?.label}</span>
        <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Avance del libro">
          <div className="progress__fill" style={{ width: `${pct}%` }} />
        </div>
        <span className="reader__pct">{pct}%</span>
      </footer>

      {/* Encabezado y pie discretos, como en un libro impreso o un Kindle. */}
      <div className="reader__running reader__running--head" aria-hidden="true">
        {isTextView ? location?.chapter ?? book?.title : book?.title}
      </div>
      <div className="reader__running reader__running--foot" aria-hidden="true">
        <span>
          {isTextView
            ? location?.pagesLeftInChapter
              ? `${location.pagesLeftInChapter} ${location.pagesLeftInChapter === 1 ? 'página' : 'páginas'} para terminar el capítulo`
              : location?.pagesLeftInChapter === 0
                ? 'Última página del capítulo'
                : ''
            : location?.label}
        </span>
        <span>{pct}%</span>
      </div>

      <Sheet open={tocOpen} onClose={() => setTocOpen(false)} title="Capítulos">
        <nav className="toc">
          {controls?.toc.map((item, i) => (
            <button
              key={`${item.target}-${i}`}
              className="toc__item"
              style={{ paddingLeft: 12 + item.depth * 18 }}
              onClick={() => {
                controls.goTo(item.target)
                setTocOpen(false)
                setChrome(false)
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </Sheet>

      {notice && (
        <div className="toast toast--visible" role="status">
          {notice}
        </div>
      )}

      {showBreak && (
        <div className="break-card" role="status" aria-live="polite">
          <Icon name="leaf" />
          <div>
            <strong>Un respiro para tus ojos</strong>
            <p>Llevas {settings.breakReminderMinutes} minutos leyendo. Mira algo lejano durante 20 segundos.</p>
          </div>
          <div className="break-card__actions">
            <button
              className="button button--ghost"
              onClick={() => {
                timer.current = snooze(timer.current, settings.breakReminderMinutes)
                setShowBreak(false)
              }}
            >
              Luego
            </button>
            <button
              className="button button--primary"
              onClick={() => {
                timer.current = tookBreak(timer.current)
                setShowBreak(false)
              }}
            >
              Listo
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
