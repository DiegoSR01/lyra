/** "page:12" → 12 */
export function parsePageLocator(locator: string | null | undefined): number | null {
  const m = locator?.match(/^page:(\d+)$/)
  return m ? Math.max(1, Number(m[1])) : null
}

/** Páginas que se dibujan: la actual y `keep` a cada lado, dentro del documento. */
export function pageWindow(current: number, total: number, keep: number): Set<number> {
  const set = new Set<number>()
  for (let n = Math.max(1, current - keep); n <= Math.min(total, current + keep); n++) set.add(n)
  return set
}
