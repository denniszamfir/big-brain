// ③ Alege subiectul: „Toate subiectele”, capitolele din programă, apoi subiectele „în curând”.
// Maximum 3 carduri pe rând, ca fiecare să aibă loc.
import { TOPICS } from '../catalog/catalog.js'
import PickCard from '../components/PickCard.jsx'
import TopBar from '../components/TopBar.jsx'
import { t } from '../i18n/index.js'
import './Screen.css'

export default function TopicScreen({ state, dispatch }) {
  const available = TOPICS.filter((topic) => topic.available)
  const upcoming = TOPICS.filter((topic) => !topic.available)
  return (
    <main className="screen">
      <TopBar
        title={t('screen.topic.title')}
        onBack={() => dispatch({ type: 'back' })}
        soundOn={state.progress.settings.sound}
        onToggleSound={() => dispatch({ type: 'toggleSound' })}
      />
      <div className="card-grid card-grid--topics">
        {available.map((topic) => (
          <PickCard
            key={topic.id}
            className={topic.mixed ? 'pick-card--mixed' : ''}
            media={
              <span className="number-brick number-brick--small">
                {topic.mixed ? t('screen.topic.allNumbers') : topic.number}
              </span>
            }
            title={t(`chapter.${topic.id}`)}
            subtitle={t(`topic.example.${topic.id}`)}
            onClick={() => dispatch({ type: 'chooseTopic', chapterId: topic.id, seed: Date.now() })}
          />
        ))}
      </div>
      <h2 className="section-label">{t('screen.topic.soon')}</h2>
      <div className="card-grid card-grid--topics card-grid--soon">
        {upcoming.map((topic) => (
          <PickCard key={topic.id} locked title={t(`topic.${topic.id}`)} />
        ))}
      </div>
    </main>
  )
}
