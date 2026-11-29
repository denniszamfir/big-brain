// Bara de sus: Înapoi (opțional), titlul ecranului, butonul de sunet.
import { t } from '../i18n/index.js'
import { BackIcon, SoundOffIcon, SoundOnIcon } from './icons.jsx'
import './TopBar.css'

export default function TopBar({ title, onBack, soundOn, onToggleSound }) {
  return (
    <header className="top-bar">
      <div className="top-bar__side">
        {onBack && (
          <button type="button" className="top-bar__icon-btn" onClick={onBack}>
            <BackIcon />
            <span>{t('ui.back')}</span>
          </button>
        )}
      </div>
      <h1 className="top-bar__title">{title}</h1>
      <div className="top-bar__side top-bar__side--end">
        <button
          type="button"
          className="top-bar__icon-btn top-bar__sound"
          onClick={onToggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? t('ui.soundOn') : t('ui.soundOff')}
          title={soundOn ? t('ui.soundOn') : t('ui.soundOff')}
        >
          {soundOn ? <SoundOnIcon /> : <SoundOffIcon />}
        </button>
      </div>
    </header>
  )
}
