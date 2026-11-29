// Final de serie (temporar): în PR C vin surpriza full screen și rezumatul cu 3 carduri.
import BrickButton from '../components/BrickButton.jsx'
import TopBar from '../components/TopBar.jsx'
import { t } from '../i18n/index.js'
import './Screen.css'

export default function SeriesDoneScreen({ state, dispatch }) {
  const results = state.lastSeries?.results ?? []
  const firstTry = results.filter((r) => r.firstTry).length
  return (
    <main className="screen">
      <TopBar
        title={t('seriesDone.title')}
        soundOn={state.progress.settings.sound}
        onToggleSound={() => dispatch({ type: 'toggleSound' })}
      />
      <section className="continue-card" style={{ gridTemplateColumns: '1fr', justifyItems: 'center', textAlign: 'center' }}>
        <h2>{t('seriesDone.text', { total: results.length, firstTry })}</h2>
        <BrickButton size="lg" onClick={() => dispatch({ type: 'back' })} autoFocus>
          {t('seriesDone.back')}
        </BrickButton>
      </section>
    </main>
  )
}
