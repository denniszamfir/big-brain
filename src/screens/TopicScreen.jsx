// ③ Alege subiectul: capitolele din programă, apoi subiectele „în curând”.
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
            media={<span className="number-brick number-brick--small">{topic.number}</span>}
            title={t(`chapter.${topic.id}`)}
            subtitle={t(`topic.example.${topic.id}`)}
            onClick={() => dispatch({ type: 'chooseTopic', chapterId: topic.id, seed: Date.now() })}
          />
        ))}
      </div>
      <h2 className="section-label">{t('screen.topic.soon')}</h2>
      <div className="card-grid card-grid--small">
        {upcoming.map((topic) => (
          <PickCard key={topic.id} locked title={t(`topic.${topic.id}`)} />
        ))}
      </div>
    </main>
  )
}
