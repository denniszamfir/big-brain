// Temporar: locul ecranului de exerciții (vine în PR B).
import { getSet } from '../catalog/catalog.js'
import TopBar from '../components/TopBar.jsx'
import { SERIES_LENGTH } from '../exercises/series.js'
import { t } from '../i18n/index.js'
import './Screen.css'

export default function ExercisesPlaceholder({ state, dispatch }) {
  const { selection } = state.progress
  const set = getSet(selection.setId)
  return (
    <main className="screen">
      <TopBar
        title={t('screen.exercises.title')}
        onBack={() => dispatch({ type: 'back' })}
        soundOn={state.progress.settings.sound}
        onToggleSound={() => dispatch({ type: 'toggleSound' })}
      />
      <section className="continue-card" style={{ gridTemplateColumns: '1fr' }}>
        <h2>{t('screen.exercises.soon', { topic: t(`chapter.${selection.chapterId}`) })}</h2>
        <p className="continue-card__topic">
          {t('screen.exercises.series', { n: SERIES_LENGTH, set: t(`set.${set.id}`) })}
        </p>
      </section>
    </main>
  )
}
