import { useEffect, useRef, useState } from 'react'
import type { PDFDocumentProxy, PDFPageProxy, RenderTask } from 'pdfjs-dist'
import { useLatest } from '../lib/useLatest'
import { AMBIENTS } from '../theme/ambients'
import { useComfort } from '../theme/context'
import { clampPage, contentBox, fitPage, FULL_PAGE, parsePageLocator, type CropBox } from './pdfPages'
import type { ReaderViewProps, TocItem } from './types'

const SWIPE_PX = 45
/** Margen alrededor de la hoja, como el borde de una página impresa. */
const GUTTER = 6

/**
 * PDF página por página, como un libro: cada hoja llena la pantalla y se pasa con toques o deslizando.
 * Se mantienen dibujadas solo la anterior, la actual y la siguiente, para pasar al instante sin gastar memoria.
 */
export function PdfView({ file, initialLocator, onReady, onLocation, onToggleChrome, onActivity, onPageTurn, onError, zoom = 1, cropMargins = true }: ReaderViewProps & { zoom?: number; cropMargins?: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null)
  const [ratio, setRatio] = useState(1.414)
  const [page, setPage] = useState(() => parsePageLocator(initialLocator) ?? 1)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const { settings } = useComfort()
  const ambient = AMBIENTS[settings.ambient]
  const cb = useLatest({ onReady, onLocation, onToggleChrome, onActivity, onPageTurn, onError })
  const pageRef = useLatest(page)
  const docRef = useLatest(doc)
  const zoomRef = useLatest(zoom)
  const [crops, setCrops] = useState<Record<number, CropBox>>({})

  const turn = useLatest((dir: 'next' | 'prev') => {
    const d = docRef.current
    if (!d) return
    const target = clampPage(pageRef.current + (dir === 'next' ? 1 : -1), d.numPages)
    if (target === pageRef.current) return
    setPage(target)
    cb.current.onActivity()
    cb.current.onPageTurn(dir)
    sheet.current?.animate(
      [
        { transform: `translateX(${dir === 'next' ? 40 : -40}px)`, opacity: 0.35 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 280, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
    )
  })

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
      setPage((p) => clampPage(p, d.numPages))
      setDoc(d)
      const toc = await resolveOutline(d).catch(() => [] as TocItem[])
      if (cancelled) return
      cb.current.onReady({
        next: () => turn.current('next'),
        prev: () => turn.current('prev'),
        goTo: (target) => setPage(clampPage(parsePageLocator(target) ?? 1, d.numPages)),
        toc,
      })
    })().catch((err) => !cancelled && cb.current.onError(err))
    return () => {
      cancelled = true
      void task?.destroy()
    }
  }, [file, cb, turn])

  // Detectar los márgenes de la hoja actual y sus vecinas, para que el contenido llene la pantalla.
  useEffect(() => {
    if (!doc || !cropMargins) return
    let cancelled = false
    for (const n of [page, page + 1, page - 1]) {
      if (n < 1 || n > doc.numPages || crops[n]) continue
      detectCrop(doc, n)
        .then((box) => !cancelled && setCrops((c) => ({ ...c, [n]: box })))
        .catch(() => !cancelled && setCrops((c) => ({ ...c, [n]: FULL_PAGE })))
    }
    return () => {
      cancelled = true
    }
  }, [doc, page, cropMargins, crops])

  // Tamaño disponible: toda la pantalla
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!doc) return
    cb.current.onLocation({
      locator: `page:${page}`,
      progress: doc.numPages > 1 ? (page - 1) / (doc.numPages - 1) : 1,
      label: `Página ${page} de ${doc.numPages}`,
    })
  }, [doc, page, cb])

  // Teclado
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') turn.current('next')
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') turn.current('prev')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [turn])

  // Gestos: deslizar pasa página (si no hay zoom); tocar los lados también.
  const start = useRef<{ x: number; y: number } | null>(null)
  const onPointerDown = (e: React.PointerEvent) => {
    start.current = { x: e.clientX, y: e.clientY }
  }
  const onPointerUp = (e: React.PointerEvent) => {
    const s = start.current
    start.current = null
    if (!s) return
    const dx = e.clientX - s.x
    const dy = e.clientY - s.y
    if (zoomRef.current === 1 && Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
      turn.current(dx < 0 ? 'next' : 'prev')
      return
    }
    if (Math.abs(dx) > 10 || Math.abs(dy) > 10) return // fue un arrastre (zoom)
    const rel = e.clientX / window.innerWidth
    if (rel < 0.28) turn.current('prev')
    else if (rel > 0.72) turn.current('next')
    else cb.current.onToggleChrome()
  }

  const cropOf = (n: number): CropBox | undefined => (cropMargins ? crops[n] : FULL_PAGE)
  const crop = cropOf(page) ?? FULL_PAGE
  const fit = fitPage(size.w - GUTTER * 2, size.h - GUTTER * 2, (ratio * crop.h) / crop.w)
  const w = fit.w * zoom
  const h = fit.h * zoom
  const paper = ambient.isDark ? ambient.colors.background : undefined
  const ink = ambient.isDark ? ambient.colors.text : undefined
  const dim = 1 - ambient.imageDimming * 0.6

  return (
    <div
      className={`pdf-book ${zoom > 1 ? 'pdf-book--zoomed' : ''}`}
      ref={box}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (start.current = null)}
    >
      {doc && w > 0 && (
        <div className="pdf-sheet" ref={sheet} style={{ width: w, height: h }}>
          {[page - 1, page, page + 1]
            .filter((n) => n >= 1 && n <= doc.numPages)
            .map((n) => (
              <PdfPage key={n} doc={doc} number={n} width={w} crop={cropOf(n)} paper={paper} ink={ink} dim={dim} hidden={n !== page} />
            ))}
        </div>
      )}
    </div>
  )
}

function PdfPage({ doc, number, width, crop, paper, ink, dim, hidden }: { doc: PDFDocumentProxy; number: number; width: number; crop?: CropBox; paper?: string; ink?: string; dim: number; hidden: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = canvas.current
    let task: RenderTask | null = null
    let page: PDFPageProxy | null = null
    let cancelled = false
    ;(async () => {
      if (!crop) return // esperando a saber dónde recortar
      page = await doc.getPage(number)
      if (cancelled || !c) return
      const base = page.getViewport({ scale: 1 })
      // Nitidez según la pantalla, con tope para no gastar memoria en teléfonos modestos.
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const scale = (width / (base.width * crop.w)) * dpr
      const viewport = page.getViewport({ scale, offsetX: -crop.x * base.width * scale, offsetY: -crop.y * base.height * scale })
      c.width = Math.floor(base.width * crop.w * scale)
      c.height = Math.floor(base.height * crop.h * scale)
      task = page.render({ canvas: c, viewport, ...(paper && ink ? { pageColors: { background: paper, foreground: ink } } : {}) })
      await task.promise
    })().catch((err) => {
      if ((err as { name?: string })?.name !== 'RenderingCancelledException') console.error('[lyra] pdf', err)
    })
    return () => {
      cancelled = true
      task?.cancel()
      page?.cleanup()
      if (c) c.width = c.height = 0
    }
  }, [doc, number, width, paper, ink, crop])

  return <canvas ref={canvas} className="pdf-canvas" hidden={hidden} style={{ filter: `brightness(${dim})` }} aria-label={`Página ${number}`} />
}

/** Dibuja la hoja en miniatura y mira dónde hay contenido. */
async function detectCrop(doc: PDFDocumentProxy, n: number): Promise<CropBox> {
  const page = await doc.getPage(n)
  const base = page.getViewport({ scale: 1 })
  const viewport = page.getViewport({ scale: 200 / base.width })
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(viewport.width)
  canvas.height = Math.ceil(viewport.height)
  await page.render({ canvas, viewport }).promise
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return FULL_PAGE
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
  return contentBox(data, canvas.width, canvas.height)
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
