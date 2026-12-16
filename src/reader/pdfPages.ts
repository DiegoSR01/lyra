/** "page:12" → 12 */
export function parsePageLocator(locator: string | null | undefined): number | null {
  const m = locator?.match(/^page:(\d+)$/)
  return m ? Math.max(1, Number(m[1])) : null
}

export function clampPage(n: number, total: number): number {
  return Math.min(Math.max(1, Math.round(n)), Math.max(1, total))
}

/** Tamaño de la hoja para que quepa entera en la pantalla sin deformarse (como "ajustar a pantalla"). */
export function fitPage(maxW: number, maxH: number, ratio: number): { w: number; h: number } {
  if (maxW <= 0 || maxH <= 0 || !(ratio > 0)) return { w: 0, h: 0 }
  const byWidth = { w: maxW, h: maxW * ratio }
  if (byWidth.h <= maxH) return { w: Math.floor(byWidth.w), h: Math.floor(byWidth.h) }
  return { w: Math.floor(maxH / ratio), h: Math.floor(maxH) }
}

export interface CropBox {
  /** Fracciones de la página (0 a 1). */
  x: number
  y: number
  w: number
  h: number
}

export const FULL_PAGE: CropBox = { x: 0, y: 0, w: 1, h: 1 }

/**
 * Encuentra dónde está el contenido de la página (texto e imágenes) para recortar los márgenes en blanco,
 * como hacen los lectores electrónicos. Recibe los píxeles de una versión pequeña de la página.
 */
export function contentBox(pixels: Uint8ClampedArray, width: number, height: number, pad = 0.025): CropBox {
  // El color del fondo es el de las esquinas (casi siempre blanco o crema).
  const at = (x: number, y: number) => (y * width + x) * 4
  const corner = [at(0, 0), at(width - 1, 0), at(0, height - 1), at(width - 1, height - 1)]
  const bg = [0, 1, 2].map((c) => corner.reduce((s, i) => s + pixels[i + c], 0) / 4)
  const isInk = (i: number) => Math.abs(pixels[i] - bg[0]) + Math.abs(pixels[i + 1] - bg[1]) + Math.abs(pixels[i + 2] - bg[2]) > 60

  let minX = width, minY = height, maxX = -1, maxY = -1
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (isInk(at(x, y))) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }
  if (maxX < 0) return FULL_PAGE // página en blanco

  const x0 = Math.max(0, minX / width - pad)
  const y0 = Math.max(0, minY / height - pad)
  const x1 = Math.min(1, (maxX + 1) / width + pad)
  const y1 = Math.min(1, (maxY + 1) / height + pad)
  // Si el recorte casi no gana espacio, o deja la página demasiado chica, mejor no recortar.
  if ((x1 - x0) * (y1 - y0) > 0.92 || x1 - x0 < 0.2 || y1 - y0 < 0.1) return FULL_PAGE
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
}
