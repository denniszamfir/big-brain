// Card de ales (clasă, set, subiect). Cu `locked`, arată „În curând” și nu poate fi apăsat.
import { t } from '../i18n/index.js'
import { LockIcon } from './icons.jsx'
import './PickCard.css'

export default function PickCard({ title, subtitle, media, footer, locked = false, onClick, className = '' }) {
  return (
    <button
      type="button"
      className={`pick-card ${locked ? 'pick-card--locked' : ''} ${className}`}
      onClick={locked ? undefined : onClick}
      disabled={locked}
    >
      {media && <span className="pick-card__media">{media}</span>}
      <span className="pick-card__text">
        <span className="pick-card__title">{title}</span>
        {subtitle && <span className="pick-card__subtitle">{subtitle}</span>}
      </span>
      {footer && !locked && <span className="pick-card__footer">{footer}</span>}
      {locked && (
        <span className="pick-card__soon">
          <LockIcon width={16} height={16} />
          {t('ui.comingSoon')}
        </span>
      )}
    </button>
  )
}
