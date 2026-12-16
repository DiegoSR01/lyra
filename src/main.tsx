import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/literata'
import '@fontsource-variable/inter'
import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/700.css'
import './index.css'
import App from './App'
import { applyToDocument } from './theme/apply'
import { loadSettings } from './theme/settings'

// Pintamos el ambiente guardado antes del primer render: nada de destellos blancos al abrir.
document.documentElement.classList.add('no-transition')
applyToDocument(loadSettings())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.remove('no-transition')))
