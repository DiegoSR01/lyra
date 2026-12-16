import { useId, type ReactNode } from 'react'

interface Props {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
  startIcon?: ReactNode
  endIcon?: ReactNode
  /** Texto legible del valor, p. ej. "Media". */
  valueText?: string
}

export function Slider({ label, value, min, max, step = 1, onChange, startIcon, endIcon, valueText }: Props) {
  const id = useId()
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div className="slider">
      <div className="slider__head">
        <label htmlFor={id}>{label}</label>
        {valueText && <span className="slider__value">{valueText}</span>}
      </div>
      <div className="slider__row">
        {startIcon && <span className="slider__icon">{startIcon}</span>}
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-valuetext={valueText}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{ '--fill': `${pct}%` } as React.CSSProperties}
        />
        {endIcon && <span className="slider__icon">{endIcon}</span>}
      </div>
    </div>
  )
}
