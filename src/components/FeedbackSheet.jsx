// Panoul care urcă de jos după „Verifică”: corect sau „mai încearcă”, cu indiciile pe rând.
import { t } from '../i18n/index.js'
import BrickButton from './BrickButton.jsx'
import './FeedbackSheet.css'

export default function FeedbackSheet({ phase, title, lines = [], hints = [], canMoreHint, onMoreHint, onRetry, onNext }) {
  const open = phase === 'correct' || phase === 'wrong'
  const ok = phase === 'correct'
  return (
    <section className={`sheet ${open ? 'sheet--open' : ''} ${ok ? 'sheet--ok' : 'sheet--retry'}`} aria-live="assertive" aria-hidden={!open}>
      {open && (
        <>
          <div className="sheet__head">
            <span className="sheet__badge" aria-hidden="true">
              {ok ? '✓' : '↻'}
            </span>
            <h2 className="sheet__title">{title}</h2>
          </div>
          {lines.map((line) => (
            <p key={line} className="sheet__line">
              {line}
            </p>
          ))}
          {!ok && hints.length > 0 && (
            <ol className="sheet__hints">
              {hints.map((hint) => (
                <li key={hint}>{hint}</li>
              ))}
            </ol>
          )}
          <div className="sheet__actions">
            {!ok && canMoreHint && (
              <BrickButton variant="secondary" onClick={onMoreHint}>
                {t('exercise.moreHint')}
              </BrickButton>
            )}
            <BrickButton className="sheet__main" onClick={ok ? onNext : onRetry} autoFocus>
              {ok ? t('exercise.next') : t('exercise.retry')}
            </BrickButton>
          </div>
        </>
      )}
    </section>
  )
}
