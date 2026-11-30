// O greșeală din panoul părinților: cerința, exercițiul, ce a răspuns Sof, răspunsul corect, data.
import { t } from '../i18n/index.js'
import { describeMistake } from './exerciseText.js'
import { CheckIcon, CrossIcon } from './icons.jsx'
import './MistakeItem.css'

export default function MistakeItem({ mistake }) {
  const shown = describeMistake(mistake)
  if (!shown) return null
  return (
    <li className="mistake">
      <div className="mistake__task">
        <span className="mistake__prompt">{shown.prompt}</span>
        {shown.body && <span className="mistake__body">{shown.body}</span>}
      </div>
      <div className="mistake__answers">
        <span className="mistake__given">
          <CrossIcon width={16} height={16} />
          {t('parents.mistakes.given', { answer: shown.given })}
        </span>
        <span className="mistake__correct">
          <CheckIcon width={16} height={16} />
          {t('parents.mistakes.correct', { answer: shown.correct })}
        </span>
      </div>
      {shown.at !== null && <span className="mistake__date">{t('parents.mistakes.date', { at: shown.at })}</span>}
    </li>
  )
}
