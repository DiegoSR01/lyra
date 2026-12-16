import { AMBIENTS, FONTS } from '../theme/ambients'
import type { ComfortSettings } from '../theme/settings'

/** Reglas de estilo del libro según el ambiente y la letra elegidos. */
export function epubThemeRules(s: ComfortSettings): Record<string, Record<string, string>> {
  const a = AMBIENTS[s.ambient]
  const imp = (v: string) => `${v} !important`
  return {
    'html, body': {
      background: imp(a.colors.background),
      color: imp(a.colors.text),
      transition: 'background-color 4s ease, color 4s ease',
    },
    body: {
      'font-family': imp(FONTS[s.font].stack),
      'font-size': imp(`${s.fontSize}px`),
      'line-height': imp(String(s.lineHeight)),
      'text-rendering': 'optimizeLegibility',
      '-webkit-font-smoothing': 'antialiased',
      hyphens: 'auto',
    },
    'p, li, blockquote, dd, div, span': {
      'font-family': 'inherit !important',
      'line-height': 'inherit !important',
    },
    'h1, h2, h3, h4, h5, h6, p, li, span, div, blockquote, figcaption, td, th': { color: 'inherit !important' },
    // Palabras o enlaces muy largos se cortan en vez de salirse de la página.
    'h1, h2, h3, h4, h5, h6, p, li, a, td, th, figcaption, blockquote': { 'overflow-wrap': 'break-word !important' },
    a: { color: imp(a.colors.accent) },
    'img, svg, image, video': {
      filter: `brightness(${1 - a.imageDimming})`,
      transition: 'filter 4s ease',
      'max-width': '100% !important',
    },
    '::selection': { background: imp(`${a.colors.accent}55`) },
  }
}
