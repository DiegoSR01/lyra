import { useLayoutEffect, useRef } from 'react'

/** Guarda siempre el valor más reciente para usarlo dentro de callbacks y efectos de larga vida. */
export function useLatest<T>(value: T) {
  const ref = useRef(value)
  useLayoutEffect(() => {
    ref.current = value
  })
  return ref
}
