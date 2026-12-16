import { AMBIENTS, type AmbientId, type FontId } from './ambients'

export interface ComfortSettings {
  ambient: AmbientId
  /** Luz cálida de 0 a 100. */
  warmth: number
  font: FontId
  /** Tamaño de letra en px. */
  fontSize: number
  lineHeight: number
  /** Ancho máximo de la columna de texto en px. */
  maxWidth: number
  /** Minutos de lectura continua antes de sugerir un descanso (0 = desactivado). */
  breakReminderMinutes: number
  /** Subir la luz cálida sola al anochecer. */
  autoNightWarmth: boolean
  /** Sonido de papel al pasar página y al abrir un libro. */
  pageSounds: boolean
}

export const DEFAULT_SETTINGS: ComfortSettings = {
  ambient: 'cream',
  warmth: AMBIENTS.cream.defaultWarmth,
  font: 'editorial',
  fontSize: 18,
  lineHeight: 1.6,
  maxWidth: 680,
  breakReminderMinutes: 20,
  autoNightWarmth: true,
  pageSounds: true,
}

export const LIMITS = {
  warmth: [0, 100],
  fontSize: [14, 30],
  lineHeight: [1.3, 2.0],
  maxWidth: [480, 900],
  breakReminderMinutes: [0, 60],
} as const

const clamp = (v: number, [lo, hi]: readonly [number, number]) =>
  Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo

/** Acepta cualquier dato guardado (incluso corrupto) y devuelve ajustes válidos. */
export function sanitize(raw: unknown): ComfortSettings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<ComfortSettings>
  const d = DEFAULT_SETTINGS
  const num = (v: unknown, fallback: number) => (typeof v === 'number' ? v : fallback)
  return {
    ambient: r.ambient && r.ambient in AMBIENTS ? r.ambient : d.ambient,
    warmth: clamp(num(r.warmth, d.warmth), LIMITS.warmth),
    font: r.font === 'editorial' || r.font === 'modern' || r.font === 'friendly' ? r.font : d.font,
    fontSize: clamp(num(r.fontSize, d.fontSize), LIMITS.fontSize),
    lineHeight: clamp(num(r.lineHeight, d.lineHeight), LIMITS.lineHeight),
    maxWidth: clamp(num(r.maxWidth, d.maxWidth), LIMITS.maxWidth),
    breakReminderMinutes: clamp(num(r.breakReminderMinutes, d.breakReminderMinutes), LIMITS.breakReminderMinutes),
    autoNightWarmth: typeof r.autoNightWarmth === 'boolean' ? r.autoNightWarmth : d.autoNightWarmth,
    pageSounds: typeof r.pageSounds === 'boolean' ? r.pageSounds : d.pageSounds,
  }
}

/** Al cambiar de ambiente, la luz cálida sube a su valor sugerido pero nunca baja la que el usuario ya eligió. */
export function withAmbient(s: ComfortSettings, ambient: AmbientId): ComfortSettings {
  return { ...s, ambient, warmth: Math.max(s.warmth, AMBIENTS[ambient].defaultWarmth) }
}

const KEY = 'lyra.comfort.v1'

/** Lectura síncrona para pintar el primer cuadro ya con el ambiente correcto (sin destellos). */
export function loadSettings(storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): ComfortSettings {
  try {
    const raw = storage?.getItem(KEY)
    return sanitize(raw ? JSON.parse(raw) : null)
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export function saveSettings(s: ComfortSettings, storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage) {
  try {
    storage?.setItem(KEY, JSON.stringify(s))
  } catch {
    /* almacenamiento lleno o bloqueado: los ajustes siguen en memoria */
  }
}

/** Horario de noche aproximado (sin pedir ubicación): de 19:30 a 6:30. */
export const NIGHT_START_MIN = 19 * 60 + 30
export const NIGHT_END_MIN = 6 * 60 + 30
/** Luz cálida mínima por la noche cuando la opción automática está encendida. */
export const NIGHT_WARMTH = 45

export function isNight(date: Date): boolean {
  const m = date.getHours() * 60 + date.getMinutes()
  return m >= NIGHT_START_MIN || m < NIGHT_END_MIN
}

/** La luz cálida que se ve de verdad: la elegida, o más si es de noche y está en automático. */
export function effectiveWarmth(s: ComfortSettings, date: Date = new Date()): number {
  return s.autoNightWarmth && isNight(date) ? Math.max(s.warmth, NIGHT_WARMTH) : s.warmth
}
