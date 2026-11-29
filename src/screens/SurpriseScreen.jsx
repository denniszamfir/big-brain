// ⑤ Surpriza de la finalul seriilor 1–3 (docs/design/flow.md): full screen, confetti,
// surpriza în 3D rotindu-se, apoi „Pune-o în casă” → zboară la locul ei → „Continuă” → rezumat.
import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { getSet } from '../catalog/catalog.js'
import BrickButton from '../components/BrickButton.jsx'
import Confetti from '../components/Confetti.jsx'
import { SoundOffIcon, SoundOnIcon } from '../components/icons.jsx'
import { t } from '../i18n/index.js'
import { sounds } from '../sound/sounds.js'
import { setProgressOf } from '../storage/progress.js'
import './SurpriseScreen.css'

const SurpriseStage = lazy(() => import('../build/SurpriseStage.jsx'))

export default function SurpriseScreen({ state, dispatch }) {
  const series = state.lastSeries
  const [stage, setStage] = useState('loading') // loading | ready | failed
  const [phase, setPhase] = useState('show') // show | placing | placed

  useEffect(() => {
    sounds.sparkle()
  }, [])

  const onLanded = useCallback(() => {
    setPhase('placed')
    sounds.build(3)
  }, [])
  const setId = series?.setId
  const onModelLoaded = useCallback((model) => dispatch({ type: 'modelLoaded', setId, ...model }), [dispatch, setId])

  if (!series?.surpriseId) return null

  const set = getSet(series.setId)
  const progress = setProgressOf(state.progress, set.id)
  const id = series.surpriseId
  const earlier = progress.surprises.filter((other) => other !== id)
  const soundOn = state.progress.settings.sound

  function onPrimary() {
    if (phase === 'placed') return dispatch({ type: 'goTo', screen: 'seriesSummary' })
    if (phase === 'show') setPhase(stage === 'failed' ? 'placed' : 'placing')
  }

  return (
    <main className="surprise">
      <Confetti />
      <button
        type="button"
        className="surprise__sound"
        onClick={() => dispatch({ type: 'toggleSound' })}
        aria-pressed={soundOn}
        aria-label={soundOn ? t('ui.soundOn') : t('ui.soundOff')}
        title={soundOn ? t('ui.soundOn') : t('ui.soundOff')}
      >
        {soundOn ? <SoundOnIcon /> : <SoundOffIcon />}
      </button>

      <header className="surprise__head">
        <p className="surprise__kicker">{t('surprise.kicker', { n: progress.seriesDone })}</p>
        <h1 className="surprise__title">{t('surprise.unlocked', { id })}</h1>
      </header>

      <div className="surprise__stage">
        <Suspense fallback={null}>
          <SurpriseStage
            set={set}
            surpriseId={id}
            earlier={earlier}
            builtBefore={series.builtBefore}
            built={progress.built}
            placing={phase !== 'show'}
            label={t('surprise.stage', { id })}
            onStatus={setStage}
            onModelLoaded={onModelLoaded}
            onLanded={onLanded}
          />
        </Suspense>
      </div>

      <BrickButton
        key={phase === 'placed' ? 'continue' : 'place'}
        size="lg"
        className="surprise__action"
        onClick={onPrimary}
        disabled={stage === 'loading' || phase === 'placing'}
        autoFocus
      >
        {phase === 'placed' ? t('surprise.continue') : t('surprise.place', { id })}
      </BrickButton>
    </main>
  )
}
