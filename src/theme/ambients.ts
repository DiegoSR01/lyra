/**
 * Ambientes de lectura. Cada uno es una paleta completa pensada para un momento del día.
 * Nunca usamos blanco puro ni negro absoluto: son los que más cansan la vista.
 */
export type AmbientId = 'day' | 'cream' | 'soft-night' | 'night-rest'

export interface Ambient {
  id: AmbientId
  /** Nombre visible, en lenguaje cotidiano. */
  name: string
  hint: string
  isDark: boolean
  colors: {
    background: string
    surface: string
    surfaceRaised: string
    text: string
    textMuted: string
    accent: string
    accentText: string
    border: string
  }
  /** Cuánto se oscurecen las ilustraciones (0 = nada, 1 = negro). */
  imageDimming: number
  /** Luz cálida que se aplica por defecto al elegir este ambiente (0 a 100). */
  defaultWarmth: number
}

export const AMBIENTS: Record<AmbientId, Ambient> = {
  day: {
    id: 'day',
    name: 'Día Claro',
    hint: 'Para leer con buena luz',
    isDark: false,
    colors: {
      background: '#FAF8F3',
      surface: '#FFFDF8',
      surfaceRaised: '#F1EDE4',
      text: '#1F1B16',
      textMuted: '#5E574D',
      accent: '#8A4F1F',
      accentText: '#FFFDF8',
      border: '#E2DCCF',
    },
    imageDimming: 0,
    defaultWarmth: 0,
  },
  cream: {
    id: 'cream',
    name: 'Papel Crema',
    hint: 'Como un libro de papel',
    isDark: false,
    colors: {
      background: '#F4ECD8',
      surface: '#FAF4E4',
      surfaceRaised: '#EADFC6',
      text: '#33281C',
      textMuted: '#65553F',
      accent: '#8E4F22',
      accentText: '#FAF4E4',
      border: '#DCCDAE',
    },
    imageDimming: 0,
    defaultWarmth: 10,
  },
  'soft-night': {
    id: 'soft-night',
    name: 'Noche Suave',
    hint: 'Oscuro sin deslumbrar',
    isDark: true,
    colors: {
      background: '#1E1D1B',
      surface: '#272522',
      surfaceRaised: '#312E2A',
      text: '#E6DFD3',
      textMuted: '#ABA294',
      accent: '#D9A066',
      accentText: '#1E1D1B',
      border: '#3B3732',
    },
    imageDimming: 0.25,
    defaultWarmth: 20,
  },
  'night-rest': {
    id: 'night-rest',
    name: 'Descanso Nocturno',
    hint: 'Luz cálida intensa antes de dormir',
    isDark: true,
    colors: {
      background: '#130E09',
      surface: '#1C150F',
      surfaceRaised: '#261C14',
      text: '#DDB68A',
      textMuted: '#A8865F',
      accent: '#C98A45',
      accentText: '#130E09',
      border: '#33261A',
    },
    imageDimming: 0.45,
    defaultWarmth: 55,
  },
}

export const AMBIENT_ORDER: AmbientId[] = ['day', 'cream', 'soft-night', 'night-rest']

/** Tipografías curadas, con nombres descriptivos en lugar de nombres técnicos. */
export type FontId = 'editorial' | 'modern' | 'friendly'

export const FONTS: Record<FontId, { name: string; hint: string; stack: string }> = {
  editorial: {
    name: 'Clásica',
    hint: 'Serif editorial para leer horas',
    stack: "'Literata Variable', Georgia, serif",
  },
  modern: {
    name: 'Moderna',
    hint: 'Limpia y sin adornos',
    stack: "'Inter Variable', system-ui, sans-serif",
  },
  friendly: {
    name: 'Fácil de leer',
    hint: 'Pensada para dislexia y baja visión',
    stack: "'Atkinson Hyperlegible', Verdana, sans-serif",
  },
}

/** Duración de los cambios de luz y color (regla RN-05: entre 3 y 5 segundos). */
export const LIGHT_TRANSITION_MS = 4000
