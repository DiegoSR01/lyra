import { lazy, Suspense, useEffect, useState } from 'react'
import { ComfortPanel } from './components/ComfortPanel'
import { WarmLight } from './components/WarmLight'
import { unlockAudio } from './lib/sounds'
import { Library } from './screens/Library'
import { ComfortProvider } from './theme/ComfortProvider'

// El lector (y sus motores EPUB/PDF) se descarga solo al abrir un libro: la biblioteca arranca más rápido.
const ReaderScreen = lazy(() => import('./reader/ReaderScreen').then((m) => ({ default: m.ReaderScreen })))

type Screen = { name: 'library' } | { name: 'reader'; bookId: string }

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'library' })
  const [comfortOpen, setComfortOpen] = useState(false)

  // Los navegadores solo permiten sonido después del primer toque.
  useEffect(() => {
    const unlock = () => unlockAudio()
    window.addEventListener('pointerdown', unlock, { once: true })
    return () => window.removeEventListener('pointerdown', unlock)
  }, [])

  // Botón "atrás" de Android: cierra paneles, luego el libro, y por último sale de la app.
  useEffect(() => {
    let remove: (() => void) | undefined
    import('@capacitor/app')
      .then(({ App: CapApp }) =>
        CapApp.addListener('backButton', () => {
          if (comfortOpen) setComfortOpen(false)
          else if (document.querySelector('.sheet--open')) window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
          else if (screen.name === 'reader') setScreen({ name: 'library' })
          else void CapApp.exitApp()
        }),
      )
      .then((h) => (remove = () => void h.remove()))
      .catch(() => undefined)
    return () => remove?.()
  }, [screen, comfortOpen])

  return (
    <ComfortProvider>
      {screen.name === 'library' && (
        <Library onOpenComfort={() => setComfortOpen(true)} onOpenBook={(bookId) => setScreen({ name: 'reader', bookId })} />
      )}
      {screen.name === 'reader' && (
        <Suspense fallback={<div className="reader__message"><span className="spinner" aria-label="Abriendo libro" /></div>}>
          <ReaderScreen bookId={screen.bookId} onClose={() => setScreen({ name: 'library' })} onOpenComfort={() => setComfortOpen(true)} />
        </Suspense>
      )}
      <ComfortPanel open={comfortOpen} onClose={() => setComfortOpen(false)} />
      <WarmLight />
    </ComfortProvider>
  )
}
