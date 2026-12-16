import { parsePageLocator } from './pdfPages'

/**
 * Traduce una posición del PDF original ("page:41") a su lugar en el libro convertido
 * ("cap3.xhtml#pg-41"). Si esa hoja no tenía texto, usa la hoja anterior más cercana.
 */
export function pageLocatorToBook(locator: string | null, pageMap: Record<number, string>): string | null {
  const page = parsePageLocator(locator)
  if (page === null) return locator // ya es una posición del libro (CFI)
  const pages = Object.keys(pageMap).map(Number).filter((p) => p <= page)
  if (!pages.length) return null
  return pageMap[Math.max(...pages)]
}

/** Para volver a la hoja original: usa la posición si ya es de página, si no, el porcentaje leído. */
export function toOriginalPage(locator: string | null, progress: number, totalPages: number, _pageMap: Record<number, string> | null | undefined): string | null {
  if (parsePageLocator(locator) !== null) return locator
  if (!locator) return null
  const total = Math.max(1, totalPages)
  return `page:${Math.min(total, Math.max(1, Math.round(progress * (total - 1)) + 1))}`
}
