// Numpad cu taste-cărămidă: 1–9, 0 (lat) și ștergere.
import { t } from '../i18n/index.js'
import './Numpad.css'

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9']

export default function Numpad({ onDigit, onErase, disabled = false, pressed = null }) {
  const key = (label, onPress, extra = '', aria) => (
    <button
      key={label}
      type="button"
      className={`numpad__key ${extra} ${pressed === label ? 'numpad__key--down' : ''}`}
      onClick={onPress}
      disabled={disabled}
      aria-label={aria}
    >
      {label}
    </button>
  )
  return (
    <div className="numpad">
      {DIGITS.map((d) => key(d, () => onDigit(d)))}
      {key('⌫', onErase, 'numpad__key--erase', t('exercise.erase'))}
      {key('0', () => onDigit('0'), 'numpad__key--zero')}
    </div>
  )
}
