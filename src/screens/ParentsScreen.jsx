// Panoul părinților („Progresul lui Sof”): scorul general, cardurile, matricea (bare pe domenii +
// radar pe capitole), ce merge bine / ce e de exersat și toate skill-urile cu ultimele greșeli.
// Apar doar subiectele deblocate (calculele din skills/scores.js). Fără PIN, pe același laptop.
// „Progres în timp”: ultimele 14 zile (skills/history.js), bare cu exerciții și linie cu % din prima.
// Jos, „Resetează statisticile” (cu confirmare) șterge scorurile, greșelile și istoricul, nu casa.
import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import DailyChart from '../components/DailyChart.jsx'
import DomainBars from '../components/DomainBars.jsx'
import RadarChart from '../components/RadarChart.jsx'
import SkillRow from '../components/SkillRow.jsx'
import StatCard from '../components/StatCard.jsx'
import TopBar from '../components/TopBar.jsx'
import { t } from '../i18n/index.js'
import { lastDays } from '../skills/history.js'
import { chapterScores, domainScores, parentStats, skillScores, strongAndWeak, visibleChapters } from '../skills/scores.js'
import './Screen.css'
import './ParentsScreen.css'

function SkillList({ title, scores, empty }) {
  return (
    <section className="parents__panel">
      <h3 className="parents__panel-title">{title}</h3>
      {scores.length > 0 ? (
        <ul className="parents__list">
          {scores.map((score) => (
            <SkillRow key={score.id} score={score} compact />
          ))}
        </ul>
      ) : (
        <p className="parents__empty">{empty}</p>
      )}
    </section>
  )
}

export default function ParentsScreen({ state, dispatch }) {
  const { progress } = state
  const stats = parentStats(progress)
  const { strong, weak } = strongAndWeak(progress)
  const skills = skillScores(progress)
  const anyScored = skills.some((score) => score.percent !== null)
  // Data de azi se citește o singură dată, la deschiderea panoului.
  const [openedAt] = useState(() => Date.now())
  const [confirmReset, setConfirmReset] = useState(false)
  const percentText = (n) => (n === null ? t('parents.none') : t('parents.percent', { n }))

  return (
    <main className="screen parents">
      <TopBar
        title={t('parents.title')}
        onBack={() => dispatch({ type: 'back' })}
        soundOn={progress.settings.sound}
        onToggleSound={() => dispatch({ type: 'toggleSound' })}
      />

      <header className="parents__head">
        <div>
          <p className="parents__date">{t('parents.date', { at: openedAt })}</p>
          <h2 className="parents__heading">{t('parents.heading', { name: progress.profile.name })}</h2>
        </div>
        <div className="parents__overall">
          <span className="parents__overall-value">{percentText(stats.firstTryPercent)}</span>
          <span className="parents__overall-label">
            {stats.firstTryPercent === null ? t('parents.overallEmpty') : t('parents.overall')}
          </span>
        </div>
      </header>

      <section className="parents__cards">
        <StatCard tone="accent" label={t('parents.card.solved')} value={stats.solved} />
        <StatCard
          tone="success"
          label={t('parents.card.firstTry')}
          value={stats.firstTryPercent ?? 0}
          format={(n) => percentText(stats.firstTryPercent === null ? null : n)}
          delay={100}
        />
        <StatCard
          label={t('parents.card.time')}
          value={Math.round(stats.activeMs / 60000)}
          format={(n) => t('summary.minutes', { n })}
          delay={200}
        />
        <StatCard tone="accent" label={t('parents.card.houses')} value={stats.housesDone} delay={300} />
      </section>

      <section className="parents__panel parents__matrix">
        <div className="parents__matrix-domains">
          <h3 className="parents__panel-title">{t('parents.domains.title')}</h3>
          <DomainBars
            rows={domainScores(progress).map((d) => ({ id: d.id, label: t(`domain.${d.id}`), percent: d.percent }))}
          />
        </div>
        <div className="parents__matrix-radar">
          <h3 className="parents__panel-title">{t('parents.radar.title')}</h3>
          <RadarChart
            label={t('parents.radar.label')}
            emptyText={t('parents.radar.empty')}
            axes={chapterScores(progress).map((c) => ({
              id: c.id,
              label: t(`chapter.${c.id}.short`),
              percent: c.percent,
            }))}
          />
        </div>
      </section>

      <div className="parents__pair">
        <SkillList
          title={t('parents.strong.title')}
          scores={strong}
          empty={anyScored ? t('parents.strong.none') : t('parents.lists.empty')}
        />
        <SkillList
          title={t('parents.weak.title')}
          scores={weak}
          empty={anyScored ? t('parents.weak.none') : t('parents.lists.empty')}
        />
      </div>

      <section className="parents__panel">
        <div>
          <h3 className="parents__panel-title">{t('parents.timeline.title')}</h3>
          <p className="parents__subtitle">{t('parents.timeline.text')}</p>
        </div>
        <DailyChart days={lastDays(progress.days, openedAt)} />
      </section>

      <section className="parents__panel">
        <h3 className="parents__panel-title">{t('parents.skills.title')}</h3>
        {visibleChapters().map((chapter) => (
          <div key={chapter.id} className="parents__chapter">
            <h4 className="section-label">{t(`chapter.${chapter.id}`)}</h4>
            <ul className="parents__list">
              {skills
                .filter((score) => score.chapter === chapter.id)
                .map((score) => (
                  <SkillRow key={score.id} score={score} mistakes={progress.mistakes?.[score.id] ?? []} />
                ))}
            </ul>
          </div>
        ))}
      </section>

      <div className="screen-footer">
        <button type="button" className="text-link" onClick={() => setConfirmReset(true)}>
          {t('parents.reset')}
        </button>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title={t('parents.resetTitle')}
        text={t('parents.resetText')}
        confirmLabel={t('parents.resetConfirm')}
        cancelLabel={t('parents.resetCancel')}
        onConfirm={() => {
          setConfirmReset(false)
          dispatch({ type: 'resetAnalytics' })
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </main>
  )
}
