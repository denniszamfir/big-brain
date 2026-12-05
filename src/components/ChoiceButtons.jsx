// Variantele de răspuns (semne, par/impar, șiruri, ore, zile, luni). Tastele 1–4 aleg varianta.
import './ChoiceButtons.css'
import { optionLabel } from './optionLabel.js'

export default function ChoiceButtons({ options, selected, correct = null, onChoose, disabled = false }) {
  // Șirurile de numere: câte unul pe rând. Cuvintele traduse (ex. „septembrie”): câte două pe rând.
  const wide = options.some((o) => Array.isArray(o))
  const words = options.some((o) => o && typeof o === 'object' && !Array.isArray(o))
  return (
    <div className={`choices ${wide ? 'choices--wide' : ''} ${words ? 'choices--words' : ''}`} role="group">
      {options.map((option, i) => {
        const state = correct === i ? 'choices__btn--correct' : selected === i ? 'choices__btn--selected' : ''
        return (
          <button
            key={i}
            type="button"
            className={`choices__btn ${state}`}
            onClick={() => onChoose(i)}
            disabled={disabled}
            aria-pressed={selected === i}
          >
            <span className="choices__key">{i + 1}</span>
            {optionLabel(option)}
          </button>
        )
      })}
    </div>
  )
}
