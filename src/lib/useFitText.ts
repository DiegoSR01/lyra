import { useLayoutEffect, type RefObject } from 'react'

/**
 * Ajusta el tamaño de letra para que el texto quepa completo en su caja.
 * Parte de un tamaño relativo al ancho de la caja y lo reduce hasta que no se desborda.
 * Funciona aunque Android agrande la letra del sistema (accesibilidad).
 */
export function useFitText(
  box: RefObject<HTMLElement | null>,
  text: RefObject<HTMLElement | null>,
  { max, min, key }: { max: number; min: number; key: unknown },
) {
  useLayoutEffect(() => {
    const b = box.current
    const t = text.current
    if (!b || !t) return
    // Ajustamos el estilo del nodo del DOM directamente: medir y cambiar sin re-render es lo más rápido.
    const fit = () => {
      const width = b.clientWidth
      if (!width) return
      let size = (width * max) / 100
      const floor = (width * min) / 100
      // oxlint-disable-next-line react/immutability
      t.style.fontSize = `${size}px`
      // Pocas iteraciones: cada paso reduce un 8 %.
      for (let i = 0; i < 24 && size > floor; i++) {
        const overflows = t.scrollHeight > b.clientHeight + 1 || t.scrollWidth > b.clientWidth + 1
        if (!overflows) break
        size = Math.max(floor, size * 0.92)
        t.style.fontSize = `${size}px`
      }
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(b)
    // Volver a ajustar cuando terminen de cargar las tipografías.
    void document.fonts?.ready.then(fit)
    return () => ro.disconnect()
  }, [box, text, max, min, key])
}
