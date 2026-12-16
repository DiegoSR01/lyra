import { useEffect, useRef } from 'react'
import type { Book as EpubBook, Rendition, Location, NavItem } from 'epubjs'
import { blobStore, keys } from '../lib/blobStore'
import { useLatest } from '../lib/useLatest'
import { useComfort } from '../theme/context'
import { epubThemeRules } from './epubTheme'
import { fontFaceCss } from './readerFonts'
import type { ReaderViewProps, TocItem } from './types'

const SWIPE_PX = 45

function flattenToc(items: NavItem[], depth = 0): TocItem[] {
  return items.flatMap((i) => [{ label: i.label.trim(), target: i.href, depth }, ...flattenToc(i.subitems ?? [], depth + 1)])
}

export function EpubView({ file, initialLocator, bookId, onReady, onLocation, onToggleChrome, onActivity, onPageTurn, onError }: ReaderViewProps) {
  const host = useRef<HTMLDivElement>(null)
  const rendition = useRef<Rendition | null>(null)
  const { settings } = useComfort()
  const settingsRef = useLatest(settings)
  const cb = useLatest({ onReady, onLocation, onToggleChrome, onActivity, onPageTurn, onError })
  const turning = useRef<'next' | 'prev' | null>(null)
  const turnRef = useRef<((dir: 'next' | 'prev') => void) | null>(null)

  useEffect(() => {
    let book: EpubBook | null = null
    let cancelled = false
    let tocLabels: TocItem[] = []

    ;(async () => {
      const { default: ePub } = await import('epubjs')
      const data = await file.arrayBuffer()
      if (cancelled || !host.current) return
      book = ePub(data)
      const r = book.renderTo(host.current, {
        width: '100%',
        height: '100%',
        flow: 'paginated',
        spread: 'none',
        allowScriptedContent: false,
      })
      rendition.current = r
      const turn = (dir: 'next' | 'prev') => {
        turning.current = dir
        void (dir === 'next' ? r.next() : r.prev())
      }
      turnRef.current = turn

      r.hooks.content.register((contents: { document: Document }) => {
        const style = contents.document.createElement('style')
        style.textContent = fontFaceCss()
        contents.document.head.appendChild(style)
      })
      r.themes.default(epubThemeRules(settingsRef.current))

      // Toques: izquierda = atrás, derecha = adelante, centro = mostrar controles. Deslizar también pasa página.
      let touchX = 0
      let touchY = 0
      r.on('touchstart', (e: TouchEvent) => {
        touchX = e.changedTouches[0].screenX
        touchY = e.changedTouches[0].screenY
      })
      r.on('touchend', (e: TouchEvent) => {
        const dx = e.changedTouches[0].screenX - touchX
        const dy = e.changedTouches[0].screenY - touchY
        if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
          cb.current.onActivity()
          turn(dx < 0 ? 'next' : 'prev')
        }
      })
      r.on('click', (e: MouseEvent) => {
        const win = e.view as Window | null
        if (win?.getSelection()?.toString()) return // está seleccionando texto
        if ((e.target as Element | null)?.closest?.('a')) return
        const frame = win?.frameElement as HTMLElement | null
        const x = (frame?.getBoundingClientRect().left ?? 0) + e.clientX
        const rel = x / window.innerWidth
        cb.current.onActivity()
        if (rel < 0.28) turn('prev')
        else if (rel > 0.72) turn('next')
        else cb.current.onToggleChrome()
      })
      r.on('keydown', (e: KeyboardEvent) => {
        if (e.key === 'ArrowRight') turn('next')
        if (e.key === 'ArrowLeft') turn('prev')
      })

      r.on('relocated', (loc: Location) => {
        if (!book) return
        const cfi = loc.start.cfi
        const hasLocations = book.locations.length() > 0
        const spineLen = book.spine ? (book.spine as unknown as { length: number }).length || 1 : 1
        const page = loc.start.displayed
        const estimate = (loc.start.index + (page.total ? (page.page - 1) / page.total : 0)) / spineLen
        const progress = loc.atEnd ? 1 : hasLocations ? book.locations.percentageFromCfi(cfi) : estimate
        const chapter = tocLabels.find((t) => book!.canonical(t.target.split('#')[0]) === book!.canonical(loc.start.href))?.label
        const left = page.total ? page.total - page.page : undefined
        cb.current.onLocation({
          locator: cfi,
          progress,
          label: chapter ?? '',
          chapter,
          pagesLeftInChapter: left,
        })
        const dir = turning.current
        turning.current = null
        if (dir) {
          cb.current.onPageTurn(dir)
          // La hoja nueva entra deslizándose desde el lado hacia el que pasamos.
          host.current?.animate(
            [
              { transform: `translateX(${dir === 'next' ? 36 : -36}px)`, opacity: 0.35 },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 280, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
          )
        }
      })

      await r.display(initialLocator ?? undefined).catch(() => r.display())
      if (cancelled) return

      const nav = await book.loaded.navigation
      tocLabels = flattenToc(nav.toc)
      cb.current.onReady({
        next: () => turn('next'),
        prev: () => turn('prev'),
        goTo: (target) => void r.display(target),
        toc: tocLabels,
      })

      // Calcular posiciones exactas en segundo plano para el porcentaje (y guardarlas para la próxima vez).
      const cached = await blobStore.get<string>(keys.locations(bookId)).catch(() => undefined)
      if (cached) book.locations.load(cached)
      else {
        const idle = (fn: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 3000 }) : setTimeout(fn, 1500))
        idle(async () => {
          if (cancelled || !book) return
          await book.locations.generate(1200)
          if (cancelled) return
          await blobStore.put(keys.locations(bookId), book.locations.save() as unknown as string).catch(() => undefined)
          const current = r.currentLocation() as unknown as Location
          if (current?.start) r.emit('relocated', current)
        })
      }
    })().catch((err) => !cancelled && cb.current.onError(err))

    return () => {
      cancelled = true
      rendition.current = null
      turnRef.current = null
      book?.destroy()
    }
    // Abrimos el libro una sola vez por archivo: la posición inicial solo importa al abrir
    // y los ajustes se aplican aparte sin recargarlo.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [file, bookId, cb, settingsRef])

  useEffect(() => {
    rendition.current?.themes.default(epubThemeRules(settings))
  }, [settings])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') turnRef.current?.('next')
      if (e.key === 'ArrowLeft') turnRef.current?.('prev')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Toques en el margen de la hoja (fuera del texto) también pasan página.
  const onMarginClick = (e: React.MouseEvent) => {
    if (e.target !== e.currentTarget) return
    const rel = e.clientX / window.innerWidth
    cb.current.onActivity()
    if (rel < 0.28) turnRef.current?.('prev')
    else if (rel > 0.72) turnRef.current?.('next')
    else cb.current.onToggleChrome()
  }

  return (
    <div className="epub-frame" onClick={onMarginClick}>
      <div className="epub-host" ref={host} />
    </div>
  )
}
