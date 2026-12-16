import { AMBIENTS, AMBIENT_ORDER, FONTS, type FontId } from '../theme/ambients'
import { useComfort } from '../theme/context'
import { LIMITS } from '../theme/settings'
import { Icon } from './Icon'
import { Sheet } from './Sheet'
import { Slider } from './Slider'
import { Switch } from './Switch'

const warmthLabel = (w: number) => (w === 0 ? 'Apagada' : w < 35 ? 'Suave' : w < 70 ? 'Media' : 'Intensa')

export function ComfortPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { settings, update, setAmbient } = useComfort()

  return (
    <Sheet open={open} onClose={onClose} title="Cuidar mi vista">
      <section aria-label="Ambiente">
        <h3 className="section-label">Ambiente</h3>
        <div className="ambients" role="radiogroup" aria-label="Ambiente de lectura">
          {AMBIENT_ORDER.map((id) => {
            const a = AMBIENTS[id]
            const selected = settings.ambient === id
            return (
              <button
                key={id}
                role="radio"
                aria-checked={selected}
                className={`ambient ${selected ? 'ambient--selected' : ''}`}
                onClick={() => setAmbient(id)}
              >
                <span className="ambient__swatch" style={{ background: a.colors.background, color: a.colors.text, borderColor: a.colors.border }}>
                  Aa
                  {selected && (
                    <span className="ambient__check" style={{ background: a.colors.accent, color: a.colors.accentText }}>
                      <Icon name="check" size={14} />
                    </span>
                  )}
                </span>
                <span className="ambient__name">{a.name}</span>
              </button>
            )
          })}
        </div>
        <p className="hint">{AMBIENTS[settings.ambient].hint}</p>
      </section>

      <Slider
        label="Luz cálida"
        value={settings.warmth}
        min={LIMITS.warmth[0]}
        max={LIMITS.warmth[1]}
        onChange={(warmth) => update({ warmth })}
        valueText={warmthLabel(settings.warmth)}
        startIcon={<Icon name="sun" size={18} />}
        endIcon={<Icon name="moon" size={18} />}
      />

      <Switch
        label="Luz cálida automática"
        hint="Sube sola al anochecer (19:30 a 6:30)"
        checked={settings.autoNightWarmth}
        onChange={(autoNightWarmth) => update({ autoNightWarmth })}
      />

      <Slider
        label="Tamaño de letra"
        value={settings.fontSize}
        min={LIMITS.fontSize[0]}
        max={LIMITS.fontSize[1]}
        onChange={(fontSize) => update({ fontSize })}
        startIcon={<span className="glyph glyph--small">A</span>}
        endIcon={<span className="glyph glyph--large">A</span>}
      />

      <Slider
        label="Espacio entre líneas"
        value={settings.lineHeight}
        min={LIMITS.lineHeight[0]}
        max={LIMITS.lineHeight[1]}
        step={0.05}
        onChange={(lineHeight) => update({ lineHeight })}
        valueText={settings.lineHeight < 1.5 ? 'Compacto' : settings.lineHeight < 1.75 ? 'Normal' : 'Amplio'}
      />

      <section aria-label="Letra">
        <h3 className="section-label">Letra</h3>
        <div className="chips" role="radiogroup" aria-label="Tipo de letra">
          {(Object.keys(FONTS) as FontId[]).map((id) => (
            <button
              key={id}
              role="radio"
              aria-checked={settings.font === id}
              className={`chip ${settings.font === id ? 'chip--selected' : ''}`}
              style={{ fontFamily: FONTS[id].stack }}
              onClick={() => update({ font: id })}
            >
              {FONTS[id].name}
            </button>
          ))}
        </div>
        <p className="hint">{FONTS[settings.font].hint}</p>
      </section>

      <section aria-label="Descanso visual">
        <h3 className="section-label">Recordarme descansar</h3>
        <div className="chips" role="radiogroup" aria-label="Recordatorio de descanso">
          {[0, 20, 30, 45].map((m) => (
            <button
              key={m}
              role="radio"
              aria-checked={settings.breakReminderMinutes === m}
              className={`chip ${settings.breakReminderMinutes === m ? 'chip--selected' : ''}`}
              onClick={() => update({ breakReminderMinutes: m })}
            >
              {m === 0 ? 'Nunca' : `Cada ${m} min`}
            </button>
          ))}
        </div>
      </section>

      <Switch
        label="Sonido de páginas"
        hint="El roce del papel al pasar cada hoja"
        checked={settings.pageSounds}
        onChange={(pageSounds) => update({ pageSounds })}
      />

      <section className="preview" aria-label="Vista previa">
        <p>
          En un lugar tranquilo, con la luz justa, las palabras parecen ordenarse solas. Así se siente leer con Lyra.
        </p>
      </section>
    </Sheet>
  )
}
