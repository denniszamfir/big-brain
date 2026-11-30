// ⑦ Casa terminată (docs/design/flow.md): casa completă rotindu-se, confetti, statisticile
// întregului set, „Diploma ta” și „Vezi cum ai construit-o” (reluarea construcției în ~10 s).
import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { isSetComplete } from '../app/state.js'
import { getSet } from '../catalog/catalog.js'
import BrickButton from '../components/BrickButton.jsx'
import Confetti from '../components/Confetti.jsx'
import StatCard from '../components/StatCard.jsx'
import TopBar from '../components/TopBar.jsx'
import { t } from '../i18n/index.js'
import { sounds } from '../sound/sounds.js'
import { setProgressOf } from '../storage/progress.js'
import './HouseDoneScreen.css'

const BuildStage = lazy(() => import('../build/BuildStage.jsx'))

export default function HouseDoneScreen({ state, dispatch }) {
  const setId = state.progress.selection.setId
  const set = getSet(setId)
  const [replayKey, setReplayKey] = useState(0) // crește la fiecare „Vezi cum ai construit-o”
  const [replaying, setReplaying] = useState(false)

  useEffect(() => {
    sounds.celebrate()
  }, [])

  const onModelLoaded = useCallback((model) => dispatch({ type: 'modelLoaded', setId, ...model }), [dispatch, setId])
  // După reluare, casa se rotește din nou.
  const onReplayDone = useCallback(() => setReplaying(false), [])
  const startReplay = () => {
    setReplaying(true)
    setReplayKey((k) => k + 1)
  }

  if (!set || !isSetComplete(state.progress, set.id)) return null

  const progress = setProgressOf(state.progress, set.id)
  const { solved, firstTry, activeMs } = progress.stats
  const percent = solved ? Math.round((100 * firstTry) / solved) : 0
  const pieces = state.models[set.id]?.pieces

  return (
    <main className="house-done">
      <Confetti count={120} seed={progress.completed} />
      <TopBar
        title={t(`set.${set.id}`)}
        soundOn={state.progress.settings.sound}
        onToggleSound={() => dispatch({ type: 'toggleSound' })}
      />

      <section className="house-done__stage">
        <Suspense fallback={<img className="set-image" src={set.image} alt="" />}>
          <BuildStage
            set={set}
            built={progress.built}
            unlocked={progress.surprises}
            celebrate={!replaying}
            replayKey={replayKey}
            onModelLoaded={onModelLoaded}
            onReplayDone={onReplayDone}
          />
        </Suspense>
      </section>

      <section className="house-done__info">
        <header className="house-done__head">
          <h2 className="house-done__title">{t('houseDone.title', { set: t(`set.${set.id}`) })}</h2>
          <p className="house-done__text">{t('houseDone.text', { exercises: set.exercises })}</p>
        </header>

        <div className="house-done__cards">
          {pieces ? (
            <StatCard tone="accent" label={t('houseDone.pieces')} value={pieces} />
          ) : (
            <StatCard tone="accent" label={t('houseDone.exercises')} value={set.exercises} />
          )}
          <StatCard
            tone="success"
            label={t('summary.firstTry')}
            value={percent}
            format={(n) => t('summary.percent', { n })}
            delay={150}
          />
          <StatCard
            label={t('summary.time')}
            value={Math.round(activeMs / 60000)}
            from={Math.min(1, Math.round(activeMs / 60000))}
            format={(n) => t('summary.minutes', { n })}
            delay={300}
          />
        </div>

        <div className="house-done__actions">
          <BrickButton size="lg" onClick={() => dispatch({ type: 'goTo', screen: 'continue' })} autoFocus>
            {t('houseDone.done')}
          </BrickButton>
          <BrickButton variant="secondary" onClick={() => dispatch({ type: 'goTo', screen: 'diploma' })}>
            {t('houseDone.diploma')}
          </BrickButton>
          <BrickButton variant="secondary" onClick={startReplay} disabled={replaying}>
            {t('houseDone.replay')}
          </BrickButton>
        </div>
      </section>
    </main>
  )
}
