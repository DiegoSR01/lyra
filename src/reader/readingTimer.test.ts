import { describe, expect, it } from 'vitest'
import { activity, initialTimer, needsBreak, snooze, tick, tookBreak } from './readingTimer'

const MIN = 60_000

describe('recordatorio de descanso', () => {
  it('cuenta solo mientras se lee', () => {
    let s = initialTimer(0)
    s = tick(s, MIN, MIN, true)
    expect(s.activeMs).toBe(MIN)
    s = tick(s, 2 * MIN, MIN, false) // app en segundo plano
    expect(s.activeMs).toBe(MIN)
    s = tick(s, 10 * MIN, MIN, true) // sin tocar nada hace 10 min
    expect(s.activeMs).toBe(MIN)
  })

  it('avisa a los 20 minutos de lectura continua', () => {
    let s = initialTimer(0)
    for (let m = 1; m <= 20; m++) s = tick(activity(s, m * MIN), m * MIN, MIN, true)
    expect(needsBreak(s, 20)).toBe(true)
    expect(needsBreak(tookBreak(s), 20)).toBe(false)
  })

  it('"recordar luego" vuelve a avisar en 5 minutos', () => {
    let s = { ...initialTimer(0), sinceBreakMs: 20 * MIN }
    s = snooze(s, 20)
    expect(needsBreak(s, 20)).toBe(false)
    s = tick(activity(s, 0), 0, 5 * MIN, true)
    expect(needsBreak(s, 20)).toBe(true)
  })

  it('desactivado nunca avisa', () => {
    expect(needsBreak({ ...initialTimer(0), sinceBreakMs: 999 * MIN }, 0)).toBe(false)
  })
})
