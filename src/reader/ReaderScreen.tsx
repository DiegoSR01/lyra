import { useCallback, useEffect, useRef, useState } from 'react'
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

  const viewProps = {
    file: file!,
    bookId,
    initialLocator: book?.locator ?? null,
    onReady: setControls,
    onLocation,
    onToggleChrome,
    onActivity,
    onPageTurn,
    onError,
  }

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

      <main className={`reader__page reader__page--${book?.format ?? 'loading'}`} style={{ maxWidth: book?.format === 'epub' ? `calc(${settings.maxWidth}px + 48px)` : undefined }}>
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
        {!error && file && book?.format === 'pdf' && <PdfView {...viewProps} zoom={zoom} cropMargins={cropMargins} />}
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
        {book?.format === 'epub' ? location?.chapter ?? book?.title : book?.title}
      </div>
      <div className="reader__running reader__running--foot" aria-hidden="true">
        <span>
          {book?.format === 'epub'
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
