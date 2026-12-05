// ④ Exerciții: în stânga exercițiul, în dreapta casa (docs/design/flow.md).
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { answerBoxes, currentExercise, hasAnswer, seriesExercises } from '../app/session.js'
import { stepsForSolved } from '../build/steps.js'
import { getSet } from '../catalog/catalog.js'
import BrickButton from '../components/BrickButton.jsx'
import ChoiceButtons from '../components/ChoiceButtons.jsx'
import { optionLabel } from '../components/optionLabel.js'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import ExerciseBody from '../components/ExerciseBody.jsx'
import FeedbackSheet from '../components/FeedbackSheet.jsx'
import Numpad from '../components/Numpad.jsx'
import PieceTray from '../components/PieceTray.jsx'
import SeriesBar from '../components/SeriesBar.jsx'
import { SoundOffIcon, SoundOnIcon } from '../components/icons.jsx'
import { render, t } from '../i18n/index.js'
import { sounds } from '../sound/sounds.js'
import { setProgressOf } from '../storage/progress.js'
import './ExerciseScreen.css'

// Casa 3D (three.js) se încarcă separat; până atunci se vede imaginea casei.
const BuildStage = lazy(() => import('../build/BuildStage.jsx'))

// Tasta secretă „=” (doar pentru părinte, fără nimic pe ecran) sare exercițiul curent, ca să
// ajungă repede la ecranele de final. Exercițiul sărit nu intră în statisticile pe skill-uri.
export default function ExerciseScreen({ state, dispatch }) {
  const session = state.progress.currentSeries
  const [confirmExit, setConfirmExit] = useState(false)
  const [pressed, setPressed] = useState(null)
  const setForSounds = session ? getSet(session.setId) : null
  // Câți pași obișnuiți are casa: vine de la casa 3D, după încărcare (null până atunci).
  const regularStepCount = setForSounds ? (state.models[setForSounds.id]?.steps ?? null) : null
  const builtForSounds = setForSounds ? setProgressOf(state.progress, setForSounds.id).built : 0

  // Sunete la schimbarea fazei: corect (+ combo) sau „mai încearcă”. Nimic la redeschiderea seriei.
  const lastPhaseRef = useRef(null)
  useEffect(() => {
    if (!session) return
    const now = { key: `${session.index}|${session.attempts}|${session.phase}`, phase: session.phase }
    const previous = lastPhaseRef.current
    lastPhaseRef.current = now
    if (!previous || previous.key === now.key) return
    if (now.phase === 'correct' && previous.phase !== 'correct') {
      sounds.correct()
      if (session.combo >= 2) sounds.combo(session.combo)
    } else if (now.phase === 'wrong' && previous.phase !== 'wrong') {
      sounds.retry()
    }
  }, [session])

  // Click de cărămidă când piesele ajung pe casă.
  const lastBuiltRef = useRef(null)
  useEffect(() => {
    const previous = lastBuiltRef.current
    lastBuiltRef.current = builtForSounds
    if (previous === null || builtForSounds <= previous || !regularStepCount || !setForSounds) return
    const steps = (k) => stepsForSolved(k, regularStepCount, setForSounds.exercises)
    sounds.build(steps(builtForSounds) - steps(previous))
  }, [builtForSounds, regularStepCount, setForSounds])

  // Tastatura: cifre, Backspace, săgețile ← → (căsuța activă), Enter, 1–4 pentru variante, Esc pentru ieșire.
  useEffect(() => {
    if (!session || confirmExit) return undefined
    const send = (action) => dispatch({ type: 'session', action: { ...action, at: Date.now() } })
    const flash = (key) => {
      setPressed(key)
      setTimeout(() => setPressed(null), 100)
    }
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const exercise = currentExercise(session)
      if (e.key === 'Escape') return setConfirmExit(true)
      if (e.key === 'b' || e.key === 'B') return dispatch({ type: 'build' })
      if (e.key === '=') {
        e.preventDefault()
        return send({ type: 'skip' })
      }
      if (e.key === 'Enter') {
        // Fără asta, Enter ar „apăsa” și butonul cu focus (ex. ultima tastă din numpad).
        e.preventDefault()
        if (session.phase === 'answering') send({ type: 'check' })
        else if (session.phase === 'wrong') send({ type: 'retry' })
        else if (session.phase === 'correct') send({ type: 'next' })
        return
      }
      if (exercise.answer.kind === 'number') {
        if (/^\d$/.test(e.key)) {
          send({ type: 'type', digit: e.key })
          flash(e.key)
        } else if (e.key === 'Backspace') {
          send({ type: 'erase' })
          flash('⌫')
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          send({ type: 'move', delta: e.key === 'ArrowLeft' ? -1 : 1 })
        }
      } else if (/^[1-9]$/.test(e.key)) {
        send({ type: 'choose', index: Number(e.key) - 1 })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [session, confirmExit, dispatch])

  if (!session) return null

  // Fiecare acțiune poartă ora, pentru timpul de lucru din rezumat.
  const send = (action) => dispatch({ type: 'session', action: { ...action, at: Date.now() } })
  const exercise = currentExercise(session)
  const total = seriesExercises(session).length
  const set = getSet(session.setId)
  const { exercisesDone, built, surprises } = setProgressOf(state.progress, set.id)
  const stepsAt = (solved) => stepsForSolved(solved, regularStepCount, set.exercises)
  const pending = exercisesDone - built
  const pendingSteps = regularStepCount ? stepsAt(exercisesDone) - stepsAt(built) : null
  const stars = pending > 0 ? session.results.slice(-pending).filter((r) => r.firstTry).length : 0
  // Numerele din set ale exercițiilor rezolvate din prima în seria asta (pentru strălucire).
  const firstSolvedInSeries = exercisesDone - session.results.length + 1
  const firstTry = session.results.flatMap((r, i) => (r.firstTry ? [firstSolvedInSeries + i] : []))
  const onModelLoaded = (model) => dispatch({ type: 'modelLoaded', setId: set.id, ...model })
  const isNumber = exercise.answer.kind === 'number'
  const done = session.index + (session.phase === 'correct' ? 1 : 0)
  const hints = exercise.hint.slice(0, session.hintsShown).map(render)
  const lastResult = session.results.at(-1)

  const correctLines = []
  if (session.phase === 'correct') {
    correctLines.push(
      regularStepCount
        ? t('exercise.gained', { steps: stepsAt(exercisesDone) - stepsAt(exercisesDone - 1) })
        : t('exercise.gainedSoon'),
    )
    if (lastResult?.firstTry) correctLines.push(t('exercise.firstTry'))
  }

  const choiceText =
    !isNumber && session.choice !== null ? optionLabel(exercise.answer.options[session.choice]) : ''

  return (
    <main className="exercise">
      <section className="exercise__lesson">
        <header className="exercise__top">
          <button type="button" className="exercise__icon-btn" onClick={() => setConfirmExit(true)} aria-label={t('exercise.exit')}>
            ✕
          </button>
          <SeriesBar done={done} total={total} combo={session.combo} />
          <button
            type="button"
            className="exercise__icon-btn exercise__sound"
            onClick={() => dispatch({ type: 'toggleSound' })}
            aria-pressed={state.progress.settings.sound}
            aria-label={state.progress.settings.sound ? t('ui.soundOn') : t('ui.soundOff')}
          >
            {state.progress.settings.sound ? <SoundOnIcon /> : <SoundOffIcon />}
          </button>
        </header>

        <h2 className="exercise__prompt">{render(exercise.prompt)}</h2>

        <div className="exercise__body" key={`${session.index}-${session.attempts}`}>
          <ExerciseBody
            body={exercise.body}
            answer={
              isNumber
                ? {
                    ...answerBoxes(session),
                    active: session.phase === 'answering',
                    onSelect: session.phase === 'correct' ? null : (index) => send({ type: 'select', index }),
                  }
                : null
            }
            choiceText={choiceText}
            shake={session.phase === 'wrong'}
          />
        </div>

        <div className="exercise__input">
          {isNumber ? (
            <Numpad
              onDigit={(digit) => send({ type: 'type', digit })}
              onErase={() => send({ type: 'erase' })}
              disabled={session.phase === 'correct'}
              pressed={pressed}
            />
          ) : (
            <ChoiceButtons
              options={exercise.answer.options}
              selected={session.choice}
              correct={session.phase === 'correct' ? exercise.answer.correct : null}
              onChoose={(index) => send({ type: 'choose', index })}
              disabled={session.phase === 'correct'}
            />
          )}
        </div>

        {session.phase === 'answering' && hints.length > 0 && (
          <div className="exercise__hint-box">
            <strong>{t('exercise.hintTitle')}</strong>
            <ol>
              {hints.map((hint) => (
                <li key={hint}>{hint}</li>
              ))}
            </ol>
          </div>
        )}

        <div className="exercise__actions">
          <button
            type="button"
            className="exercise__hint-btn"
            onClick={() => send({ type: 'hint' })}
            disabled={session.hintsShown >= exercise.hint.length}
            aria-label={t('exercise.hint')}
            title={t('exercise.hint')}
          >
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18h6M10 21h4" />
              <path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2V16h5v-.2c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3z" fill="var(--accent)" />
            </svg>
          </button>
          <BrickButton className="exercise__check" onClick={() => send({ type: 'check' })} disabled={!hasAnswer(session)}>
            {t('exercise.check')}
          </BrickButton>
        </div>

        <FeedbackSheet
          phase={session.phase}
          title={session.phase === 'correct' ? t(`exercise.praise.${session.index % 4}`) : t('exercise.wrong')}
          lines={correctLines}
          hints={hints}
          canMoreHint={session.hintsShown < exercise.hint.length}
          onMoreHint={() => send({ type: 'hint' })}
          onRetry={() => send({ type: 'retry' })}
          onNext={() => send({ type: 'next' })}
        />
      </section>

      <section className="exercise__build">
        <header className="exercise__build-head">
          <h2 className="exercise__set">{t(`set.${set.id}`)}</h2>
          <p className="exercise__set-progress">
            {t('set.progress', { done: exercisesDone, total: set.exercises })}
            {regularStepCount && ` · ${t('build.progress', { step: stepsAt(built), total: regularStepCount })}`}
          </p>
        </header>
        <div className="exercise__stage">
          <Suspense fallback={<img className="set-image" src={set.image} alt="" />}>
            <BuildStage set={set} built={built} firstTry={firstTry} unlocked={surprises} onModelLoaded={onModelLoaded} />
          </Suspense>
        </div>
        <PieceTray
          hasPending={pending > 0}
          pendingSteps={pendingSteps}
          stars={stars}
          onBuild={() => dispatch({ type: 'build' })}
        />
      </section>

      <ConfirmDialog
        open={confirmExit}
        title={t('exercise.exitTitle')}
        text={t('exercise.exitText')}
        confirmLabel={t('exercise.exitConfirm')}
        cancelLabel={t('exercise.exitCancel')}
        onConfirm={() => {
          setConfirmExit(false)
          dispatch({ type: 'goTo', screen: 'continue' })
        }}
        onCancel={() => setConfirmExit(false)}
      />
    </main>
  )
}
