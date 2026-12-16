import { useEffect, useRef, useState } from 'react'
import type { PDFDocumentProxy, PDFPageProxy, RenderTask } from 'pdfjs-dist'
import { AMBIENTS } from '../theme/ambients'
import { useComfort } from '../theme/context'
import { useLatest } from '../lib/useLatest'
import type { ReaderViewProps, TocItem } from './types'
import { pageWindow, parsePageLocator } from './pdfPages'

/** Páginas que mantenemos dibujadas alrededor de la actual (±3, según la especificación). */
const KEEP = 3

export function PdfView({ file, initialLocator, onReady, onLocation, onToggleChrome, onActivity, onError, zoom = 1 }: ReaderViewProps & { zoom?: number }) {
  const scroller = useRef<HTMLDivElement>(null)
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null)
  const [ratio, setRatio] = useState(1.414)
  const [current, setCurrent] = useState(() => parsePageLocator(initialLocator) ?? 1)
  const [width, setWidth] = useState(0)
  const { settings } = useComfort()
  const ambient = AMBIENTS[settings.ambient]
  const cb = useLatest({ onReady, onLocation, onToggleChrome, onActivity, onError })
  const currentRef = useLatest(current)

  // Abrir el documento
  useEffect(() => {
    let task: { destroy(): Promise<void>; promise: Promise<PDFDocumentProxy> } | null = null
    let cancelled = false
    ;(async () => {
      const { pdfjs } = await import('./pdfjs')
      const data = new Uint8Array(await file.arrayBuffer())
      task = pdfjs.getDocument({ data })
      const d = await task.promise
      if (cancelled) return
      const first = await d.getPage(1)
      const vp = first.getViewport({ scale: 1 })
      setRatio(vp.height / vp.width)
      setDoc(d)

      const toc = await resolveOutline(d).catch(() => [] as TocItem[])
      if (cancelled) return
      cb.current.onReady({
        next: () => scrollToPage(scroller.current, Math.min(d.numPages, currentRef.current + 1)),
        prev: () => scrollToPage(scroller.current, Math.max(1, currentRef.current - 1)),
        goTo: (target) => scrollToPage(scroller.current, parsePageLocator(target) ?? 1),
        toc,
      })
    })().catch((err) => !cancelled && cb.current.onError(err))
    return () => {
      cancelled = true
      void task?.destroy()
    }
  }, [file, cb, currentRef])

  // Ancho disponible
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const ro = new ResizeObserver(() => setWidth(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Ir a la última página leída al abrir
  const jumped = useRef(false)
  useEffect(() => {
    if (!doc || !width || jumped.current) return
    jumped.current = true
    requestAnimationFrame(() => scrollToPage(scroller.current, current, 'instant'))
  }, [doc, width, current])

  // Detectar la página visible
  useEffect(() => {
    const el = scroller.current
    if (!el || !doc) return
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const mid = el.scrollTop + el.clientHeight / 2
        const pages = el.querySelectorAll<HTMLElement>('[data-page]')
        for (const p of pages) {
          if (p.offsetTop <= mid && p.offsetTop + p.offsetHeight >= mid) {
            const n = Number(p.dataset.page)
            if (n !== currentRef.current) setCurrent(n)
            break
          }
        }
        cb.current.onActivity()
      })
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [doc, cb, currentRef])

  useEffect(() => {
    if (!doc) return
    cb.current.onLocation({
      locator: `page:${current}`,
      progress: doc.numPages > 1 ? (current - 1) / (doc.numPages - 1) : 1,
      label: `Página ${current} de ${doc.numPages}`,
    })
  }, [doc, current, cb])

  if (!doc) return <div className="pdf-scroller" ref={scroller} />

  const pageWidth = Math.min(width - 16, 900) * zoom
  const visible = pageWindow(current, doc.numPages, KEEP)
  const pageColors = ambient.isDark ? { background: ambient.colors.background, foreground: ambient.colors.text } : null

  return (
    <div
      className="pdf-scroller"
      ref={scroller}
      onClick={(e) => {
        if (window.getSelection()?.toString()) return
        const rel = e.clientX / window.innerWidth
        if (rel > 0.25 && rel < 0.75) cb.current.onToggleChrome()
      }}
    >
      {Array.from({ length: doc.numPages }, (_, i) => i + 1).map((n) => (
        <div key={n} className="pdf-page" data-page={n} style={{ width: pageWidth, height: pageWidth * ratio }}>
          {visible.has(n) && pageWidth > 0 && (
            <PdfPage doc={doc} number={n} width={pageWidth} paper={pageColors?.background} ink={pageColors?.foreground} dim={1 - ambient.imageDimming * 0.6} />
          )}
        </div>
      ))}
    </div>
  )
}

function PdfPage({ doc, number, width, paper, ink, dim }: { doc: PDFDocumentProxy; number: number; width: number; paper?: string; ink?: string; dim: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = canvas.current
    let task: RenderTask | null = null
    let page: PDFPageProxy | null = null
    let cancelled = false
    ;(async () => {
      page = await doc.getPage(number)
      if (cancelled || !c) return
      const base = page.getViewport({ scale: 1 })
      // Nitidez según la pantalla, con tope para no gastar memoria en teléfonos modestos.
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const viewport = page.getViewport({ scale: (width / base.width) * dpr })
      c.width = Math.floor(viewport.width)
      c.height = Math.floor(viewport.height)
      task = page.render({ canvas: c, viewport, ...(paper && ink ? { pageColors: { background: paper, foreground: ink } } : {}) })
      await task.promise
    })().catch((err) => {
      if ((err as { name?: string })?.name !== 'RenderingCancelledException') console.error('[lyra] pdf', err)
    })
    return () => {
      cancelled = true
      task?.cancel()
      page?.cleanup()
      // Liberar memoria del lienzo al salir de la ventana de páginas.
      if (c) c.width = c.height = 0
    }
  }, [doc, number, width, paper, ink])

  return <canvas ref={canvas} className="pdf-canvas" style={{ filter: `brightness(${dim})` }} aria-label={`Página ${number}`} />
}

function scrollToPage(el: HTMLElement | null, n: number, behavior: ScrollBehavior = 'smooth') {
  const target = el?.querySelector<HTMLElement>(`[data-page="${n}"]`)
  if (el && target) el.scrollTo({ top: target.offsetTop - 8, behavior })
}

async function resolveOutline(doc: PDFDocumentProxy): Promise<TocItem[]> {
  const outline = await doc.getOutline()
  if (!outline) return []
  const out: TocItem[] = []
  const walk = async (items: typeof outline, depth: number) => {
    for (const item of items) {
      try {
        const dest = typeof item.dest === 'string' ? await doc.getDestination(item.dest) : item.dest
        if (dest?.[0]) {
          const index = await doc.getPageIndex(dest[0])
          out.push({ label: item.title, target: `page:${index + 1}`, depth })
        }
      } catch {
        /* entrada rota del índice: la omitimos */
      }
      if (item.items?.length) await walk(item.items, depth + 1)
    }
  }
  await walk(outline, 0)
  return out
}
