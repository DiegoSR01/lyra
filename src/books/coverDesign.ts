/**
 * Portadas propias de Lyra: todas con el mismo estilo editorial (como el libro de bienvenida),
 * pero cada libro con su color y su adorno, elegidos siempre igual a partir de su firma.
 */

export interface CoverPalette {
  name: string
  /** Degradado de fondo, de arriba a abajo. */
  from: string
  to: string
  /** Tinta del título y del marco. */
  ink: string
  /** Detalle de color (el "punto" de Lyra y el adorno). */
  accent: string
}

/** Tonos de encuadernación: cálidos, profundos y sin saturar, en armonía con los ambientes. */
export const PALETTES: CoverPalette[] = [
  { name: 'Terracota', from: '#9C5B2E', to: '#5E3417', ink: '#F4ECD8', accent: '#D9A066' },
  { name: 'Bosque', from: '#3F5E4A', to: '#22382B', ink: '#EEF0E2', accent: '#C9B46A' },
  { name: 'Tinta', from: '#2F4566', to: '#1A2840', ink: '#EAE6DA', accent: '#D9A066' },
  { name: 'Ciruela', from: '#6B3B57', to: '#3D1F31', ink: '#F3E7E4', accent: '#E0A889' },
  { name: 'Ocre', from: '#8A6224', to: '#58390F', ink: '#FBF3E1', accent: '#E9C989' },
  { name: 'Pizarra', from: '#4E5A63', to: '#2B3339', ink: '#ECEBE6', accent: '#D7B27A' },
  { name: 'Borgoña', from: '#7E2F33', to: '#4A1619', ink: '#F5E8DC', accent: '#E3B36E' },
  { name: 'Laguna', from: '#2E6566', to: '#173B3C', ink: '#E9F0EA', accent: '#E8C27D' },
]

export type Ornament = 'stars' | 'lines' | 'arch' | 'circles' | 'diamond'
export const ORNAMENTS: Ornament[] = ['stars', 'lines', 'arch', 'circles', 'diamond']

/** Número estable a partir de un texto (FNV-1a). */
export function hashString(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

export interface CoverDesign {
  palette: CoverPalette
  ornament: Ornament
  /** Tamaño del título según su largo, en % del ancho de la portada. */
  titleSize: number
}

export function designFor(seed: string, title: string): CoverDesign {
  const h = hashString(seed)
  const len = title.length
  const bySentence = len <= 12 ? 14 : len <= 24 ? 12 : len <= 40 ? 10.5 : len <= 70 ? 9 : 7.5
  // La palabra más larga debe caber entera en una línea, sin cortarse con guion.
  const longest = Math.max(...title.split(/\s+/).map((w) => w.length), 1)
  const byWord = 130 / longest
  const titleSize = Math.max(6, Math.min(bySentence, Math.round(byWord * 10) / 10))
  return {
    palette: PALETTES[h % PALETTES.length],
    ornament: ORNAMENTS[Math.floor(h / PALETTES.length) % ORNAMENTS.length],
    titleSize,
  }
}

/** Títulos muy largos se recortan con elegancia en la portada (el título completo sigue en la ficha). */
export function coverTitle(title: string, max = 90): string {
  const t = title.replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  const cut = t.slice(0, max)
  return cut.slice(0, cut.lastIndexOf(' ') > max * 0.6 ? cut.lastIndexOf(' ') : max).replace(/[,;:.\s-]+$/, '') + '…'
}
