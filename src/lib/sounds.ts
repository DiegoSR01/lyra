/**
 * Sonidos de papel generados al momento con Web Audio: no hay archivos que descargar
 * y cada vuelta de página suena un poco distinta, como en un libro real.
 */
let ctx: AudioContext | null = null
let noise: AudioBuffer | null = null

function audio(): AudioContext | null {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null
  ctx ??= new AudioContext({ latencyHint: 'interactive' })
  if (ctx.state === 'suspended') void ctx.resume()
  if (!noise) {
    // Ruido "rosado" suave: se parece más al roce del papel que el ruido blanco.
    const len = ctx.sampleRate * 1.2
    noise = ctx.createBuffer(1, len, ctx.sampleRate)
    const d = noise.getChannelData(0)
    let b0 = 0, b1 = 0, b2 = 0
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1
      b0 = 0.99765 * b0 + w * 0.099046
      b1 = 0.963 * b1 + w * 0.2965164
      b2 = 0.57 * b2 + w * 1.0526913
      d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2
    }
  }
  return ctx
}

const rand = (a: number, b: number) => a + Math.random() * (b - a)

/** Un roce de papel: ruido filtrado con un barrido de frecuencia y una envolvente rápida. */
function rustle(c: AudioContext, at: number, dur: number, gain: number, from: number, to: number) {
  const src = c.createBufferSource()
  src.buffer = noise
  const band = c.createBiquadFilter()
  band.type = 'bandpass'
  band.Q.value = 0.9
  band.frequency.setValueAtTime(from, at)
  band.frequency.exponentialRampToValueAtTime(to, at + dur)
  const high = c.createBiquadFilter()
  high.type = 'highpass'
  high.frequency.value = 350
  const env = c.createGain()
  env.gain.setValueAtTime(0.0001, at)
  env.gain.exponentialRampToValueAtTime(gain, at + dur * 0.25)
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  src.connect(band).connect(high).connect(env).connect(c.destination)
  src.start(at, rand(0, 0.8), dur + 0.05)
}

/** El pequeño golpe de la hoja al asentarse. */
function settle(c: AudioContext, at: number, gain: number) {
  const o = c.createOscillator()
  o.type = 'sine'
  o.frequency.setValueAtTime(rand(150, 190), at)
  o.frequency.exponentialRampToValueAtTime(70, at + 0.08)
  const env = c.createGain()
  env.gain.setValueAtTime(0.0001, at)
  env.gain.exponentialRampToValueAtTime(gain, at + 0.01)
  env.gain.exponentialRampToValueAtTime(0.0001, at + 0.1)
  o.connect(env).connect(c.destination)
  o.start(at)
  o.stop(at + 0.12)
}

export function playPageTurn(direction: 'next' | 'prev' = 'next') {
  const c = audio()
  if (!c) return
  const t = c.currentTime + 0.005
  const dur = rand(0.2, 0.28)
  const [from, to] = direction === 'next' ? [rand(900, 1300), rand(3200, 4200)] : [rand(3000, 3800), rand(900, 1200)]
  rustle(c, t, dur, rand(0.22, 0.3), from, to)
  settle(c, t + dur * 0.85, 0.05)
}

/** Abrir un libro: la tapa y un par de hojas que se acomodan. */
export function playBookOpen() {
  const c = audio()
  if (!c) return
  const t = c.currentTime + 0.01
  settle(c, t, 0.12)
  rustle(c, t + 0.04, 0.45, 0.16, 600, 2600)
  rustle(c, t + 0.32, 0.25, 0.1, 1400, 3600)
}

/** Llamar en el primer toque del usuario: los navegadores solo permiten sonido tras una interacción. */
export function unlockAudio() {
  audio()
}
