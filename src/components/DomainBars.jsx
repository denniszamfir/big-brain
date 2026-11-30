// Barele pe domenii (panoul părinților): numele și procentul scrise, bara colorată dedesubt.
// Culorile merg în ordine fixă (indigo, pepene, galben închis), verificate pentru daltonism.
import { t } from '../i18n/index.js'
import './DomainBars.css'

// rows: [{ id, label, percent | null }]
export default function DomainBars({ rows }) {
  return (
    <ul className="domain-bars">
      {rows.map((row, i) => (
        <li key={row.id} className={`domain-bars__row domain-bars__row--${i % 3}`}>
          <span className="domain-bars__label">{row.label}</span>
          <span className={`domain-bars__value ${row.percent === null ? 'domain-bars__value--none' : ''}`}>
            {row.percent === null ? t('parents.none') : t('parents.percent', { n: row.percent })}
          </span>
          <span
            className="domain-bars__track"
            role="progressbar"
            aria-label={row.label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={row.percent ?? 0}
          >
            <span className="domain-bars__fill" style={{ width: `${row.percent ?? 0}%` }} />
          </span>
        </li>
      ))}
    </ul>
  )
}
