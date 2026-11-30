// Continuă: de la a doua vizită, primul exercițiu e la un singur clic distanță.
// Când casa e gata: „Vezi casa” (⑦) sau „Construiește-o din nou”.
import { useState } from 'react'
import { hasUnfinishedSeries, isSetComplete } from '../app/state.js'
import { getSet } from '../catalog/catalog.js'
import BrickButton from '../components/BrickButton.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import TopBar from '../components/TopBar.jsx'
import { t } from '../i18n/index.js'
import { setProgressOf } from '../storage/progress.js'
import './Screen.css'
import './ContinueScreen.css'

export default function ContinueScreen({ state, dispatch }) {
  const [confirmRebuild, setConfirmRebuild] = useState(false)
  const { profile, selection } = state.progress
  const set = getSet(selection.setId)
  const { exercisesDone, completed } = setProgressOf(state.progress, set.id)
  const percent = Math.round((exercisesDone / set.exercises) * 100)
  // Casa e gata și nu mai e nicio serie de terminat (vezi hasUnfinishedSeries).
  const houseDone = isSetComplete(state.progress, set.id) && !hasUnfinishedSeries(state.progress)
  // „Începe casa de la zero” apare doar dacă e ceva de șters (un exercițiu făcut sau o serie începută).
  const started = exercisesDone > 0 || hasUnfinishedSeries(state.progress)
  // Același dialog și aceeași acțiune (rebuildSet); textele diferă după cum e casa.
  const dialog = houseDone ? 'rebuild' : 'restart'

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

          {houseDone ? (
            <>
              <p className="continue-card__done">{t('screen.continue.houseDone')}</p>
              {completed > 1 && <p className="continue-card__topic">{t('screen.continue.completed', { n: completed })}</p>}
              <BrickButton size="lg" onClick={() => dispatch({ type: 'goTo', screen: 'houseDone' })} autoFocus>
                {t('screen.continue.seeHouse')}
              </BrickButton>
              <div className="continue-card__links">
                <button type="button" className="text-link" onClick={() => setConfirmRebuild(true)}>
                  {t('screen.continue.rebuild')}
                </button>
                <button type="button" className="text-link" onClick={() => dispatch({ type: 'goTo', screen: 'set' })}>
                  {t('screen.continue.changeSet')}
                </button>
              </div>
            </>
          ) : (
            <>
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
                {started && (
                  <button type="button" className="text-link" onClick={() => setConfirmRebuild(true)}>
                    {t('screen.continue.restart')}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </section>
      <div className="screen-footer">
        <button type="button" className="text-link" onClick={() => dispatch({ type: 'openParents' })}>
          {t('ui.parents')}
        </button>
      </div>

      <ConfirmDialog
        open={confirmRebuild}
        title={t(`screen.continue.${dialog}Title`)}
        text={t(`screen.continue.${dialog}Text`)}
        confirmLabel={t(`screen.continue.${dialog}Confirm`)}
        cancelLabel={t('screen.continue.rebuildCancel')}
        onConfirm={() => {
          setConfirmRebuild(false)
          dispatch({ type: 'rebuildSet' })
        }}
        onCancel={() => setConfirmRebuild(false)}
      />
    </main>
  )
}
