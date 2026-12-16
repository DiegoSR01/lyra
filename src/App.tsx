import { useState } from 'react'
import { ComfortPanel } from './components/ComfortPanel'
import { WarmLight } from './components/WarmLight'
import { Library } from './screens/Library'
import { ComfortProvider } from './theme/ComfortProvider'

export default function App() {
  const [comfortOpen, setComfortOpen] = useState(false)
  return (
    <ComfortProvider>
      <Library onOpenComfort={() => setComfortOpen(true)} />
      <ComfortPanel open={comfortOpen} onClose={() => setComfortOpen(false)} />
      <WarmLight />
    </ComfortProvider>
  )
}
