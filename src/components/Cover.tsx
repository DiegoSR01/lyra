import { useRef } from 'react'
import type { Book } from '../books/repository'
import { useFitText } from '../lib/useFitText'
import { coverTitle, designFor, type Ornament } from '../books/coverDesign'

/** Adornos de la parte superior, dibujados con el color de la tinta y el acento. */
function OrnamentArt({ kind }: { kind: Ornament }) {
  const common = { fill: 'none', stroke: 'var(--c-ink)', strokeWidth: 1.2, strokeLinecap: 'round' as const }
  switch (kind) {
    case 'stars':
      return (
        <svg viewBox="0 0 100 30" aria-hidden="true">
          <path {...common} d="M10 15h28M62 15h28" strokeOpacity={0.55} />
          <path d="M50 5l2.6 7.4L60 15l-7.4 2.6L50 25l-2.6-7.4L40 15l7.4-2.6Z" fill="var(--c-accent)" />
          <circle cx="38" cy="15" r="1.4" fill="var(--c-ink)" />
          <circle cx="62" cy="15" r="1.4" fill="var(--c-ink)" />
        </svg>
      )
    case 'lines':
      return (
        <svg viewBox="0 0 100 30" aria-hidden="true">
          <path {...common} d="M14 9h72M24 15h52M14 21h72" strokeOpacity={0.6} />
          <path d="M46 15h8" stroke="var(--c-accent)" strokeWidth={3} strokeLinecap="round" />
        </svg>
      )
    case 'arch':
      return (
        <svg viewBox="0 0 100 30" aria-hidden="true">
          <path {...common} d="M28 27a22 22 0 0 1 44 0" strokeOpacity={0.6} />
          <path {...common} d="M36 27a14 14 0 0 1 28 0" strokeOpacity={0.4} />
          <circle cx="50" cy="20" r="4" fill="var(--c-accent)" />
        </svg>
      )
    case 'circles':
      return (
        <svg viewBox="0 0 100 30" aria-hidden="true">
          <circle {...common} cx="42" cy="15" r="9" strokeOpacity={0.55} />
          <circle {...common} cx="58" cy="15" r="9" strokeOpacity={0.55} />
          <circle cx="50" cy="15" r="3.2" fill="var(--c-accent)" />
        </svg>
      )
    case 'diamond':
      return (
        <svg viewBox="0 0 100 30" aria-hidden="true">
          <path {...common} d="M50 3l12 12-12 12-12-12Z" strokeOpacity={0.6} />
          <path d="M50 9l6 6-6 6-6-6Z" fill="var(--c-accent)" />
          <path {...common} d="M12 15h22M66 15h22" strokeOpacity={0.45} />
        </svg>
      )
  }
}

/**
 * Portada propia de Lyra: mismo tamaño y estilo para todos los libros, con su título y autor.
 * Es HTML y SVG (no una imagen), así que se ve nítida en cualquier pantalla y no ocupa espacio.
 */
export function Cover({ book, className = '' }: { book: Pick<Book, 'title' | 'author' | 'fileHash' | 'format'>; className?: string }) {
  const { palette, ornament, titleSize } = designFor(book.fileHash, book.title)
  const title = coverTitle(book.title)
  const titleBox = useRef<HTMLDivElement>(null)
  const titleText = useRef<HTMLDivElement>(null)
  const authorBox = useRef<HTMLDivElement>(null)
  const authorText = useRef<HTMLSpanElement>(null)
  // El título ocupa el espacio libre y se achica lo necesario para verse completo.
  useFitText(titleBox, titleText, { max: titleSize * (100 / 86), min: 5.5, key: title })
  useFitText(authorBox, authorText, { max: 6.5, min: 4.6, key: book.author })
  const style = {
    '--c-from': palette.from,
    '--c-to': palette.to,
    '--c-ink': palette.ink,
    '--c-accent': palette.accent,
  } as React.CSSProperties

  return (
    <div className={`cover lcover ${className}`} style={style} aria-hidden="true">
      <div className="lcover__frame">
        <div className="lcover__ornament">
          <OrnamentArt kind={ornament} />
        </div>
        <div className="lcover__title-box" ref={titleBox}>
          <div className="lcover__title" ref={titleText}>
            {title}
          </div>
        </div>
        <div className="lcover__rule" />
        {/* Sin autor conocido no inventamos nada: la línea queda vacía. */}
        <div className="lcover__author" ref={authorBox}>
          {book.author && <span ref={authorText}>{book.author}</span>}
        </div>
        <div className="lcover__mark">
          <svg viewBox="0 0 64 64">
            <path d="M18 46V18h6v22h14v6z" fill="var(--c-ink)" fillOpacity={0.85} />
            <circle cx="44" cy="22" r="5" fill="var(--c-accent)" />
          </svg>
        </div>
      </div>
    </div>
  )
}
