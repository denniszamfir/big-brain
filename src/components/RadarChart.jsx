// Radarul pe capitole (panoul părinților): o axă pentru fiecare capitol, 0% în centru, 100% la margine.
// Liniile dintre puncte sunt drepte (o curbă ar arăta valori care nu există).
// Procentul e scris mereu lângă numele axei; la hover / focus apare și bula cu cifra.
import { useState } from 'react'
import { t } from '../i18n/index.js'
import { labelPlacement, radarPoint, ringPoints, toPoints } from './radarGeometry.js'
import './RadarChart.css'

const VIEW = { width: 560, height: 340 }
const BOX = { cx: 280, cy: 180, r: 115 }
const RINGS = [1, 0.75, 0.5, 0.25]
const LABEL_GAP = 26

// axes: [{ id, label, percent | null }]
export default function RadarChart({ axes, label, emptyText }) {
  const [active, setActive] = useState(null)
  const count = axes.length
  const points = axes.map((axis, i) => radarPoint(i, count, (axis.percent ?? 0) / 100, BOX))
  const withData = axes.filter((axis) => axis.percent !== null).length
  const shown = active !== null && axes[active]?.percent !== null ? active : null

  return (
    <figure className="radar">
      <svg className="radar__svg" viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} role="img" aria-label={label}>
        {RINGS.map((fraction, i) => (
          <polygon key={fraction} className={`radar__ring radar__ring--${i}`} points={ringPoints(count, fraction, BOX)} />
        ))}
        {axes.map((axis, i) => {
          const end = radarPoint(i, count, 1, BOX)
          return <line key={axis.id} className="radar__axis" x1={BOX.cx} y1={BOX.cy} x2={end.x} y2={end.y} />
        })}

        {withData >= 2 && <polygon className="radar__shape" points={toPoints(points)} />}

        {axes.map((axis, i) => {
          const place = labelPlacement(i, count, BOX, LABEL_GAP)
          return (
            <text key={axis.id} className="radar__label" x={place.x} y={place.y} textAnchor={place.anchor}>
              <tspan>{axis.label}</tspan>
              <tspan
                x={place.x}
                dy="1.35em"
                className={`radar__value ${axis.percent === null ? 'radar__value--none' : ''}`}
              >
                {axis.percent === null ? t('parents.none') : t('parents.percent', { n: axis.percent })}
              </tspan>
            </text>
          )
        })}

        {axes.map((axis, i) =>
          axis.percent === null ? null : (
            <g
              key={axis.id}
              className={`radar__point ${shown === i ? 'radar__point--active' : ''}`}
              tabIndex={0}
              aria-label={`${axis.label}: ${t('parents.percent', { n: axis.percent })}`}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            >
              <circle className="radar__hit" cx={points[i].x} cy={points[i].y} r={18} />
              <circle className="radar__dot" cx={points[i].x} cy={points[i].y} r={6} />
            </g>
          ),
        )}

        {shown !== null && (
          <g className="radar__tooltip" transform={`translate(${points[shown].x} ${points[shown].y})`} aria-hidden="true">
            <rect x={-26} y={-44} width={52} height={28} rx={9} />
            <text x={0} y={-25} textAnchor="middle">
              {t('parents.percent', { n: axes[shown].percent })}
            </text>
          </g>
        )}
      </svg>
      {withData < 2 && <figcaption className="radar__empty">{emptyText}</figcaption>}
    </figure>
  )
}
