import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // Rutas relativas: el mismo build sirve para Capacitor (file/https local) y para GitHub Pages.
  base: './',
  build: {
    target: 'es2022',
    // Las dependencias pesadas (SQLite web, motores de lectura) se cargan bajo demanda.
    chunkSizeWarningLimit: 900,
  },
})
