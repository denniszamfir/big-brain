// Banii de pe masă: bancnote (dreptunghiuri) și monede (cercuri), cu valoarea scrisă mare.
// Desene simple, în culorile noastre, nu copii ale banilor reali (decizia din 05.12.2026).
import { t } from '../i18n/index.js'
import './MoneyPile.css'

export default function MoneyPile({ items }) {
  return (
    <ul className="money" aria-label={t('body.money')}>
      {items.map((item, i) => (
        <li key={i} className={`money__${item.type} money__${item.type}--${item.value}`}>
          <span className="money__value">{item.value}</span>
          <span className="money__unit">{t('body.moneyUnit', item)}</span>
        </li>
      ))}
    </ul>
  )
}
