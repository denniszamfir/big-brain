// Linkurile discrete de jos (ecranele Clasa și Continuă): panoul pentru părinți și limba.
// Linkul de limbă e scris în cealaltă limbă („English” / „Română”), ca să-l recunoască cine are nevoie.
import { getLanguage, t } from '../i18n/index.js'
import './ScreenFooter.css'

export default function ScreenFooter({ dispatch }) {
  const other = getLanguage() === 'ro' ? 'en' : 'ro'
  return (
    <div className="screen-footer">
      <button type="button" className="text-link" onClick={() => dispatch({ type: 'openParents' })}>
        {t('ui.parents')}
      </button>
      <span className="screen-footer__dot" aria-hidden="true">
        ·
      </span>
      <button
        type="button"
        className="text-link"
        lang={other}
        onClick={() => dispatch({ type: 'setLanguage', language: other })}
      >
        {t('ui.otherLanguage')}
      </button>
    </div>
  )
}
