// Răspunsul cu numere: câte o căsuță pentru fiecare cifră (S, Z, U). Sof poate apăsa pe orice căsuță:
// pe unități scrie spre stânga, pe prima spre dreapta (regulile sunt în app/session.js).
import { t } from '../i18n/index.js'
import { placeOf } from './answerBoxes.js'
import './AnswerBoxes.css'

export default function AnswerBoxes({ digits, cursor, active, shake, onSelect }) {
  const count = digits.length
  return (
    <span
      className={`answer-boxes ${shake ? 'answer-boxes--shake' : ''}`}
      role="group"
      aria-label={t('exercise.answerSlot')}
    >
      {digits.map((digit, i) => {
        const place = placeOf(i, count)
        const isActive = active && i === cursor
        return (
          <button
            key={i}
            type="button"
            className={`answer-box ${digit !== null ? 'answer-box--filled' : ''} ${isActive ? 'answer-box--active' : ''}`}
            onClick={onSelect ? () => onSelect(i) : undefined}
            disabled={!onSelect}
            aria-current={isActive ? 'true' : undefined}
            aria-label={t('answer.box', { place: t(`answer.placeName.${place}`), digit: digit ?? t('answer.empty') })}
          >
            <span className="answer-box__digit">{digit ?? ''}</span>
            <span className="answer-box__place" aria-hidden="true">
              {t(`answer.place.${place}`)}
            </span>
          </button>
        )
      })}
    </span>
  )
}
