// Bara seriei (1–20), cu știfturi, și eticheta „N la rând” deasupra.
import { t } from '../i18n/index.js'
import './SeriesBar.css'

export default function SeriesBar({ done, total, combo }) {
  return (
    <div className="series-bar">
      {combo >= 2 && (
        <span key={combo} className="series-bar__combo">
          {t('exercise.combo', { n: combo })}
        </span>
      )}
      <div
        className={`series-bar__track ${combo >= 2 ? 'series-bar__track--combo' : ''}`}
        role="progressbar"
        aria-label={t('exercise.seriesProgress', { n: done, total })}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
      >
        <div className="series-bar__fill" style={{ width: `${(done / total) * 100}%` }} />
      </div>
    </div>
  )
}
