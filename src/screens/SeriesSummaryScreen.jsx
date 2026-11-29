// ⑥ Rezumatul seriei (docs/design/flow.md): 3 carduri (pași, % din prima, timp),
// apoi „Încă o serie” sau „Gata pe azi”.
import { useEffect } from 'react'
import { stepsForSolved } from '../build/steps.js'
import { getSet } from '../catalog/catalog.js'
import { SERIES_LENGTH } from '../exercises/series.js'
import BrickButton from '../components/BrickButton.jsx'
import Confetti from '../components/Confetti.jsx'
import StatCard from '../components/StatCard.jsx'
import TopBar from '../components/TopBar.jsx'
import { t } from '../i18n/index.js'
import { sounds } from '../sound/sounds.js'
import { setProgressOf } from '../storage/progress.js'
import './SeriesSummaryScreen.css'

// Titlul după cât a rezolvat din prima. Niciodată un mesaj negativ.
const titleTier = (percent) => (percent === 100 ? 'perfect' : percent >= 80 ? 'great' : percent >= 50 ? 'good' : 'done')

export default function SeriesSummaryScreen({ state, dispatch }) {
  const series = state.lastSeries

  useEffect(() => {
    sounds.fanfare()
  }, [])

  if (!series) return null

  const set = getSet(series.setId)
  const progress = setProgressOf(state.progress, set.id)
  const results = series.results
  const percent = results.length ? Math.round((100 * results.filter((r) => r.firstTry).length) / results.length) : 0
  const minutes = Math.round((series.activeMs ?? 0) / 60000)
  const stepCount = state.models[set.id]?.steps
  const stepsAt = (solved) => stepsForSolved(solved, stepCount, set.exercises)
  const setDone = progress.exercisesDone >= set.exercises

  return (
    <main className="screen summary">
      {/* Confetti doar dacă n-a fost deja pe ecranul surprizei. */}
      {!series.surpriseId && <Confetti seed={progress.seriesDone} />}
      <TopBar
        title={t(`set.${set.id}`)}
        soundOn={state.progress.settings.sound}
        onToggleSound={() => dispatch({ type: 'toggleSound' })}
      />

      <header className="summary__head">
        <h2 className="summary__title">{t(`summary.title.${titleTier(percent)}`)}</h2>
        <p className="summary__text">
          {t('summary.text', { n: progress.seriesDone, total: Math.round(set.exercises / SERIES_LENGTH) })}
        </p>
      </header>

      <section className="summary__cards">
        {stepCount ? (
          <StatCard
            tone="accent"
            label={t('summary.steps')}
            value={stepsAt(series.solvedAfter) - stepsAt(series.solvedBefore)}
          />
        ) : (
          <StatCard tone="accent" label={t('summary.exercises')} value={results.length} />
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
          value={minutes}
          from={Math.min(1, minutes)}
          format={(n) => t('summary.minutes', { n })}
          delay={300}
        />
      </section>

      <footer className="summary__actions">
        {!setDone && (
          <BrickButton size="lg" onClick={() => dispatch({ type: 'start', seed: Date.now() })} autoFocus>
            {t('summary.again')}
          </BrickButton>
        )}
        <BrickButton
          size="lg"
          variant={setDone ? 'primary' : 'secondary'}
          onClick={() => dispatch({ type: 'goTo', screen: 'continue' })}
          autoFocus={setDone}
        >
          {t('summary.done')}
        </BrickButton>
      </footer>
    </main>
  )
}
