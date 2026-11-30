// Nivelul unui skill: iconiță + text (nu doar culoare), pe fundalul nivelului.
import { t } from '../i18n/index.js'
import { CheckIcon, ClimbIcon, DotsIcon, SparkIcon, StarIcon } from './icons.jsx'
import './LevelBadge.css'

const ICONS = { new: SparkIcon, few: DotsIcon, learning: ClimbIcon, good: CheckIcon, mastered: StarIcon }

export default function LevelBadge({ level }) {
  const Icon = ICONS[level]
  return (
    <span className={`level-badge level-badge--${level}`}>
      <Icon width={16} height={16} />
      {t(`parents.level.${level}`)}
    </span>
  )
}
