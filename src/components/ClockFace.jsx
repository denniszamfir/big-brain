// Ceasul cu ace din exercițiile cu ceasul. Acele diferă prin lungime, grosime și culoare
// (acul mic e scurt, gros și închis; acul mare e lung, subțire și violet).
import { dialPoint, handAngles } from './clockGeometry.js'
import './ClockFace.css'

const CENTER = { cx: 100, cy: 100 }
const HOURS = Array.from({ length: 12 }, (_, i) => i + 1)
const MINUTE_TICKS = Array.from({ length: 60 }, (_, i) => i)

export default function ClockFace({ h, m, label }) {
  const angles = handAngles({ h, m })
  const hourEnd = dialPoint(angles.hour, 34, CENTER)
  const minuteEnd = dialPoint(angles.minute, 50, CENTER)
  return (
    <svg className="clock" viewBox="0 0 200 200" role="img" aria-label={label}>
      <circle className="clock__face" cx={CENTER.cx} cy={CENTER.cy} r={92} />
      {MINUTE_TICKS.map((i) => {
        const big = i % 5 === 0
        const from = dialPoint(i * 6, big ? 78 : 83, CENTER)
        const to = dialPoint(i * 6, 87, CENTER)
        return (
          <line
            key={i}
            className={`clock__tick ${big ? 'clock__tick--hour' : ''}`}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
          />
        )
      })}
      {HOURS.map((hour) => {
        const at = dialPoint(hour * 30, 64, CENTER)
        return (
          <text key={hour} className="clock__number" x={at.x} y={at.y} textAnchor="middle" dominantBaseline="central">
            {hour}
          </text>
        )
      })}
      <line className="clock__hand clock__hand--hour" x1={CENTER.cx} y1={CENTER.cy} x2={hourEnd.x} y2={hourEnd.y} />
      <line className="clock__hand clock__hand--minute" x1={CENTER.cx} y1={CENTER.cy} x2={minuteEnd.x} y2={minuteEnd.y} />
      <circle className="clock__pin" cx={CENTER.cx} cy={CENTER.cy} r={6} />
    </svg>
  )
}
