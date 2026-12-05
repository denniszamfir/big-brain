// ③ Alege subiectul: „Toate subiectele”, capitolele din programă (cu număr), subiectele de viață
// de zi cu zi (cu iconiță), apoi subiectele „în curând”, dacă sunt. Maximum 3 carduri pe rând.
import { TOPICS } from '../catalog/catalog.js'
import { CalendarIcon, ClockIcon, CoinIcon, RulerIcon } from '../components/icons.jsx'
import PickCard from '../components/PickCard.jsx'
import TopBar from '../components/TopBar.jsx'
import { t } from '../i18n/index.js'
import './Screen.css'

const TOPIC_ICONS = { clock: ClockIcon, coin: CoinIcon, ruler: RulerIcon, calendar: CalendarIcon }

// Ce scrie pe cărămidă: „Tot” pentru amestec, iconița subiectului sau numărul capitolului.
function TopicBrick({ topic }) {
  const Icon = TOPIC_ICONS[topic.icon]
  return (
    <span className="number-brick number-brick--small">
      {topic.mixed ? t('screen.topic.allBrick') : Icon ? <Icon className="topic-icon" /> : topic.number}
    </span>
  )
}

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
            media={<TopicBrick topic={topic} />}
            title={t(`chapter.${topic.id}`)}
            subtitle={t(`topic.example.${topic.id}`)}
            onClick={() => dispatch({ type: 'chooseTopic', chapterId: topic.id, seed: Date.now() })}
          />
        ))}
      </div>
      {upcoming.length > 0 && (
        <>
          <h2 className="section-label">{t('screen.topic.soon')}</h2>
          <div className="card-grid card-grid--topics card-grid--soon">
            {upcoming.map((topic) => (
              <PickCard key={topic.id} locked title={t(`topic.${topic.id}`)} />
            ))}
          </div>
        </>
      )}
    </main>
  )
}
