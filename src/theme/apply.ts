import { AMBIENTS, FONTS } from './ambients'
import { effectiveWarmth, type ComfortSettings } from './settings'

/** Escribe el ambiente como variables CSS; las transiciones suaves las hace el CSS (@property). */
export function applyToDocument(s: ComfortSettings, root: HTMLElement = document.documentElement) {
  const a = AMBIENTS[s.ambient]
  const vars: Record<string, string> = {
    '--bg': a.colors.background,
    '--surface': a.colors.surface,
    '--surface-raised': a.colors.surfaceRaised,
    '--text': a.colors.text,
    '--text-muted': a.colors.textMuted,
    '--accent': a.colors.accent,
    '--accent-text': a.colors.accentText,
    '--border': a.colors.border,
    '--image-dim': String(1 - a.imageDimming),
    '--warmth': String(effectiveWarmth(s) / 100),
    '--reading-font': FONTS[s.font].stack,
    '--reading-size': `${s.fontSize}px`,
    '--reading-leading': String(s.lineHeight),
    '--reading-width': `${s.maxWidth}px`,
  }
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v)
  root.dataset.ambient = a.id
  root.style.colorScheme = a.isDark ? 'dark' : 'light'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', a.colors.background)
}
