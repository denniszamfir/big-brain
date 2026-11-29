// Cutia cu piese: ce a câștigat Sof și n-a pus încă pe casă, plus butonul „Construiește!”.
import { t } from '../i18n/index.js'
import BrickButton from './BrickButton.jsx'
import './PieceTray.css'

export default function PieceTray({ pendingSteps, hasPending, stars, onBuild }) {
  return (
    <div className={`tray ${hasPending ? 'tray--full' : ''}`}>
      <div className="tray__box">
        <span className="tray__title">{t('tray.title')}</span>
        {hasPending ? (
          <span key={pendingSteps ?? 'loading'} className="tray__count">
            {pendingSteps ? t('tray.steps', { n: pendingSteps }) : t('tray.loading')}
            {stars > 0 && <span className="tray__stars">{` · ${'★'.repeat(Math.min(stars, 5))}`}</span>}
          </span>
        ) : (
          <span className="tray__empty">{t('tray.empty')}</span>
        )}
      </div>
      <div className="tray__action">
        <BrickButton className={hasPending ? 'tray__build--pulse' : ''} onClick={onBuild} disabled={!hasPending}>
          {t('tray.build')}
        </BrickButton>
        {hasPending && <span className="tray__key">{t('tray.key')}</span>}
      </div>
    </div>
  )
}
