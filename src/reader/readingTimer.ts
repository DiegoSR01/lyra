/**
 * Cuenta solo el tiempo de lectura real: la app visible y alguna interacción reciente.
 * Si el usuario deja el teléfono quieto más de IDLE_MS, se deja de contar.
 */
export const IDLE_MS = 3 * 60_000

export interface TimerState {
  activeMs: number
  /** Tiempo continuo desde el último descanso. */
  sinceBreakMs: number
  lastActivity: number
}

export const initialTimer = (now: number): TimerState => ({ activeMs: 0, sinceBreakMs: 0, lastActivity: now })

export function tick(s: TimerState, now: number, elapsedMs: number, visible: boolean): TimerState {
  if (!visible || now - s.lastActivity > IDLE_MS) return s
  return { ...s, activeMs: s.activeMs + elapsedMs, sinceBreakMs: s.sinceBreakMs + elapsedMs }
}

export const activity = (s: TimerState, now: number): TimerState => ({ ...s, lastActivity: now })

export function needsBreak(s: TimerState, reminderMinutes: number): boolean {
  return reminderMinutes > 0 && s.sinceBreakMs >= reminderMinutes * 60_000
}

export const tookBreak = (s: TimerState): TimerState => ({ ...s, sinceBreakMs: 0 })
/** "Recordar luego": vuelve a avisar en 5 minutos. */
export const snooze = (s: TimerState, reminderMinutes: number): TimerState => ({
  ...s,
  sinceBreakMs: Math.max(0, reminderMinutes * 60_000 - 5 * 60_000),
})
