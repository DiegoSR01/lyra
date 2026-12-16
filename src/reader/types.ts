export interface TocItem {
  label: string
  target: string
  depth: number
}

/** Lo que cada motor (EPUB o PDF) expone a la pantalla de lectura. */
export interface ReaderControls {
  next(): void
  prev(): void
  goTo(target: string): void
  toc: TocItem[]
}

export interface LocationInfo {
  locator: string
  /** 0 a 1 */
  progress: number
  /** Texto corto para la barra inferior, p. ej. "Capítulo 3" o "Página 12 de 240". */
  label: string
}

export interface ReaderViewProps {
  file: Blob
  initialLocator: string | null
  bookId: string
  onReady(controls: ReaderControls): void
  onLocation(info: LocationInfo): void
  /** Toque en el centro: mostrar u ocultar los controles. */
  onToggleChrome(): void
  /** Cualquier interacción de lectura (para medir tiempo activo). */
  onActivity(): void
  onError(err: unknown): void
}
