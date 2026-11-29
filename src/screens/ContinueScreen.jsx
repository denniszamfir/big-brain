// Continuă: de la a doua vizită, primul exercițiu e la un singur clic distanță.
import { getSet } from '../catalog/catalog.js'
import BrickButton from '../components/BrickButton.jsx'
import TopBar from '../components/TopBar.jsx'
import { t } from '../i18n/index.js'
import { setProgressOf } from '../storage/progress.js'
import './Screen.css'
import './ContinueScreen.css'

export default function ContinueScreen({ state, dispatch }) {
  const { profile, selection } = state.progress
  const set = getSet(selection.setId)
  const { exercisesDone } = setProgressOf(state.progress, set.id)
  const percent = Math.round((exercisesDone / set.exercises) * 100)

  return (
    <main className="screen">
      <TopBar
        title={t('screen.continue.hello', { name: profile.name })}
        soundOn={state.progress.settings.sound}
        onToggleSound={() => dispatch({ type: 'toggleSound' })}
      />
      <section className="continue-card">
        <div className="continue-card__stage">
          <img className="set-image" src={set.image} alt={t(`set.${set.id}`)} />
        </div>
        <div className="continue-card__info">
          <h2 className="continue-card__set">{t(`set.${set.id}`)}</h2>
          <div className="continue-card__progress">
            <span>{t('set.progress', { done: exercisesDone, total: set.exercises })}</span>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={set.exercises}
              aria-valuenow={exercisesDone}
            >
              <div className="progress-fill" style={{ width: `${percent}%` }} />
            </div>
          </div>
          <p className="continue-card__topic">
            {t('screen.continue.topic', { topic: t(`chapter.${selection.chapterId}`) })}
          </p>
          <BrickButton size="lg" onClick={() => dispatch({ type: 'start', seed: Date.now() })} autoFocus>
            {t('screen.continue.cta')}
          </BrickButton>
          <div className="continue-card__links">
            <button type="button" className="text-link" onClick={() => dispatch({ type: 'goTo', screen: 'topic' })}>
              {t('screen.continue.changeTopic')}
            </button>
            <button type="button" className="text-link" onClick={() => dispatch({ type: 'goTo', screen: 'set' })}>
              {t('screen.continue.changeSet')}
            </button>
          </div>
        </div>
      </section>
      <div className="screen-footer">
        <button type="button" className="text-link" disabled>
          {t('ui.parents')} · {t('ui.comingSoon')}
        </button>
      </div>
    </main>
  )
}
