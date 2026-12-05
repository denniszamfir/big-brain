// „Progres în timp” (panoul părinților): ultimele 14 zile din calendar, pe aceleași coloane.
// Sus, bare = exerciții rezolvate pe zi; jos, linie = % din prima pe zi (o singură axă pe grafic).
// Zilele fără exerciții rămân goale; linia unește doar zile alăturate care au procent.
// La hover / focus pe o zi apare bula cu cifrele ei; tabelul ascuns le dă cititoarelor de ecran.
import { useState } from 'react'
import { t } from '../i18n/index.js'
import { niceMax } from '../skills/history.js'
import { barPath, column, lineSegments, valueY } from './dailyChartGeometry.js'
import './DailyChart.css'

const VIEW = { width: 760, height: 348 }
const X = { left: 52, right: 752 }
const BARS = { top: 34, bottom: 150 }
const LINE = { top: 204, bottom: 290 }
const TITLE_Y = { bars: 16, line: 186 }
const DAY_Y = { number: 316, weekday: 336 }

// days: lastDays(...) din skills/history.js
export default function DailyChart({ days }) {
  const [active, setActive] = useState(null)
  if (!days.some((day) => day.solved > 0)) return <p className="daily__empty">{t('parents.timeline.empty')}</p>

  const max = niceMax(Math.max(...days.map((day) => day.solved)))
  const cols = days.map((_, i) => column(i, days.length, X))
  const points = days.map((day, i) => (day.percent === null ? null : { x: cols[i].x, y: valueY(day.percent, 100, LINE) }))
  const shown = active === null ? null : days[active]
  const percentText = (day) =>
    day.percent !== null ? t('parents.timeline.percent', { n: day.percent }) : day.solved > 0 ? t('parents.timeline.noPercent') : ''
  const solvedText = (day) => (day.solved > 0 ? t('parents.solved', { n: day.solved }) : t('parents.timeline.none'))
  // Bula stă deasupra zilei; la margini se mută spre interior, ca să nu iasă din card.
  const align = active === null ? 'center' : active < 2 ? 'start' : active > days.length - 3 ? 'end' : 'center'

  return (
    <figure className="daily">
      <svg className="daily__svg" viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} role="img" aria-label={t('parents.timeline.label')}>
        <text className="daily__title" x={0} y={TITLE_Y.bars}>
          {t('parents.timeline.solved')}
        </text>
        <text className="daily__title" x={0} y={TITLE_Y.line}>
          {t('parents.timeline.firstTry')}
        </text>

        {[0, max / 2, max].map((tick) => {
          const y = valueY(tick, max, BARS)
          return (
            <g key={`b${tick}`}>
              <line className="daily__grid" x1={X.left} x2={X.right} y1={y} y2={y} />
              <text className="daily__tick" x={X.left - 10} y={y} dy="0.35em" textAnchor="end">
                {tick}
              </text>
            </g>
          )
        })}
        {[0, 50, 100].map((tick) => {
          const y = valueY(tick, 100, LINE)
          return (
            <g key={`l${tick}`}>
              <line className="daily__grid" x1={X.left} x2={X.right} y1={y} y2={y} />
              <text className="daily__tick" x={X.left - 10} y={y} dy="0.35em" textAnchor="end">
                {t('parents.percent', { n: tick })}
              </text>
            </g>
          )
        })}

        {shown && (
          <line className="daily__cursor" x1={cols[active].x} x2={cols[active].x} y1={BARS.top - 6} y2={LINE.bottom} />
        )}

        {days.map((day, i) => (
          <path
            key={day.day}
            className={`daily__bar ${active === i ? 'daily__bar--active' : ''}`}
            d={barPath(cols[i].x, cols[i].bar, valueY(day.solved, max, BARS), BARS.bottom)}
          />
        ))}

        {lineSegments(points).map(([a, b]) => (
          <line key={`${a.x}`} className="daily__line" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
        ))}
        {points.map((point, i) =>
          point ? (
            <circle
              key={days[i].day}
              className={`daily__dot ${active === i ? 'daily__dot--active' : ''}`}
              cx={point.x}
              cy={point.y}
              r={active === i ? 6 : 4.5}
            />
          ) : null,
        )}

        {days.map((day, i) => (
          <text
            key={day.day}
            className={`daily__day ${day.today ? 'daily__day--today' : ''}`}
            x={cols[i].x}
            y={DAY_Y.number}
            textAnchor="middle"
          >
            <tspan>{day.today ? t('parents.timeline.today') : new Date(day.at).getDate()}</tspan>
            <tspan className="daily__weekday" x={cols[i].x} y={DAY_Y.weekday}>
              {t('parents.timeline.weekday', { at: day.at })}
            </tspan>
          </text>
        ))}

        {days.map((day, i) => (
          <rect
            key={day.day}
            className="daily__hit"
            x={cols[i].x - cols[i].slot / 2}
            y={BARS.top - 10}
            width={cols[i].slot}
            height={VIEW.height - BARS.top + 10}
            tabIndex={day.solved > 0 ? 0 : -1}
            aria-label={`${t('parents.timeline.date', { at: day.at })}: ${solvedText(day)}. ${percentText(day)}`}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
          />
        ))}
      </svg>

      {shown && (
        <div
          className={`daily__tooltip daily__tooltip--${align}`}
          style={{ left: `${(cols[active].x / VIEW.width) * 100}%`, top: `${(BARS.top / VIEW.height) * 100}%` }}
          aria-hidden="true"
        >
          <strong className="daily__tooltip-value">{solvedText(shown)}</strong>
          {percentText(shown) && <span className="daily__tooltip-percent">{percentText(shown)}</span>}
          <span className="daily__tooltip-date">{t('parents.timeline.date', { at: shown.at })}</span>
        </div>
      )}

      <table className="visually-hidden">
        <caption>{t('parents.timeline.label')}</caption>
        <thead>
          <tr>
            <th scope="col">{t('parents.timeline.day')}</th>
            <th scope="col">{t('parents.timeline.solved')}</th>
            <th scope="col">{t('parents.timeline.firstTry')}</th>
          </tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr key={day.day}>
              <th scope="row">{t('parents.timeline.date', { at: day.at })}</th>
              <td>{day.solved}</td>
              <td>{day.percent === null ? t('parents.none') : t('parents.percent', { n: day.percent })}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
