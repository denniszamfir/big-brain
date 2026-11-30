// Un skill în panoul părinților: nume, câte exerciții, bara, procentul, nivelul și ultimele greșeli.
import { useState } from 'react'
import { t } from '../i18n/index.js'
import { ChevronIcon } from './icons.jsx'
import LevelBadge from './LevelBadge.jsx'
import MistakeItem from './MistakeItem.jsx'
import './SkillRow.css'

// score: { id, solved, percent | null, level } (din skills/scores.js); mistakes: ultimele greșeli
export default function SkillRow({ score, mistakes = [], compact = false }) {
  const [open, setOpen] = useState(false)
  const { id, solved, percent, level } = score
  return (
    <li className={`skill-row ${compact ? 'skill-row--compact' : ''}`}>
      <div className="skill-row__main">
        <span className="skill-row__name">
          {t(`skill.${id}`)}
          {!compact && <span className="skill-row__count">{t('parents.solved', { n: solved })}</span>}
        </span>
        {!compact && (
          <span className="skill-row__track" aria-hidden="true">
            <span className={`skill-row__fill skill-row__fill--${level}`} style={{ width: `${percent ?? 0}%` }} />
          </span>
        )}
        <span className={`skill-row__percent ${percent === null ? 'skill-row__percent--none' : ''}`}>
          {percent === null ? t('parents.none') : t('parents.percent', { n: percent })}
        </span>
        <LevelBadge level={level} />
      </div>
      {!compact && mistakes.length > 0 && (
        <>
          <button
            type="button"
            className={`skill-row__toggle ${open ? 'skill-row__toggle--open' : ''}`}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {t('parents.mistakes.show', { n: mistakes.length })}
            <ChevronIcon width={18} height={18} />
          </button>
          {open && (
            <ul className="skill-row__mistakes" aria-label={t('parents.mistakes.title')}>
              {mistakes.map((mistake, i) => (
                <MistakeItem key={`${mistake.at}-${i}`} mistake={mistake} />
              ))}
            </ul>
          )}
        </>
      )}
    </li>
  )
}
