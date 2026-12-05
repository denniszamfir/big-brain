// ⑤ Surpriza de la finalul seriilor 1–3 (docs/design/flow.md): full screen, confetti,
// surpriza în 3D rotindu-se; Sof îi dă un nume („Pune-o în casă” merge doar cu nume) →
// zboară la locul ei („Ana se mută în casă!”) → „Continuă” → rezumat.
import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { cleanName, NAME_MAX } from '../app/state.js'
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
  const [nameInput, setNameInput] = useState('')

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
  const name = progress.surpriseNames[id] ?? null
  const asking = phase === 'show'
  const canPlace = cleanName(nameInput) !== '' && stage !== 'loading'

  // „Pune-o în casă” (doar cu nume): numele se salvează, apoi surpriza zboară în casă.
  function onPlace(event) {
    event.preventDefault()
    if (!canPlace) return
    dispatch({ type: 'nameSurprise', name: nameInput })
    setPhase(stage === 'failed' ? 'placed' : 'placing')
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
        <h1 className="surprise__title">
          {!asking && name ? t('surprise.movingIn', { name }) : t('surprise.unlocked', { id })}
        </h1>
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

      {asking ? (
        <form className="surprise__name" onSubmit={onPlace}>
          <label className="surprise__name-label" htmlFor="surprise-name">
            {t('surprise.nameQuestion', { id })}
          </label>
          <input
            id="surprise-name"
            className="surprise__name-input"
            value={nameInput}
            onChange={(event) => setNameInput(event.target.value)}
            maxLength={NAME_MAX}
            placeholder={t('surprise.namePlaceholder')}
            autoComplete="off"
            spellCheck={false}
            autoFocus
          />
          <BrickButton type="submit" size="lg" className="surprise__action" disabled={!canPlace}>
            {t('surprise.place', { id })}
          </BrickButton>
        </form>
      ) : (
        <BrickButton
          key="continue"
          size="lg"
          className="surprise__action"
          onClick={() => dispatch({ type: 'goTo', screen: 'seriesSummary' })}
          disabled={phase === 'placing'}
          autoFocus
        >
          {t('surprise.continue')}
        </BrickButton>
      )}
    </main>
  )
}
