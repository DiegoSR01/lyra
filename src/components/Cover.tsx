import { useEffect, useState } from 'react'
import type { Book } from '../books/repository'
import { blobStore, keys } from '../lib/blobStore'
import { coverUrls as urlCache } from './coverCache'

/** Color estable por libro para las portadas dibujadas. */
function hue(seed: string) {
  let h = 0
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) % 360
  return h
}

export function Cover({ book, className = '' }: { book: Book; className?: string }) {
  const [url, setUrl] = useState(() => urlCache.get(book.id) ?? null)

  useEffect(() => {
    if (!book.hasCover || urlCache.has(book.id)) return
    let alive = true
    blobStore
      .get(keys.cover(book.id))
      .then((blob) => {
        if (!blob || !alive) return
        const u = URL.createObjectURL(blob)
        urlCache.set(book.id, u)
        setUrl(u)
      })
      .catch(() => undefined)
    return () => {
      alive = false
    }
  }, [book.id, book.hasCover])

  if (url) return <img className={`cover ${className}`} src={url} alt="" loading="lazy" decoding="async" />

  const h = hue(book.fileHash)
  return (
    <div className={`cover cover--drawn ${className}`} style={{ background: `linear-gradient(160deg, hsl(${h} 35% 42%), hsl(${(h + 30) % 360} 40% 28%))` }} aria-hidden="true">
      <span className="cover__title">{book.title}</span>
      {book.author && <span className="cover__author">{book.author}</span>}
    </div>
  )
}
