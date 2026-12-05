// Afișează exercițiul: calcul, comparație, sute/zeci/unități, număr, problemă, ceas sau bani.
// Răspunsul cu numere se scrie în căsuțe (`answer`: { digits, cursor, active, onSelect }), puse în
// locul gol al calculului. Când exercițiul nu are loc gol (ex. succesorul, rotunjirea, o problemă),
// căsuțele apar sub exercițiu. La comparații, locul gol arată semnul ales (`choiceText`).
import { Fragment } from 'react'
import { render, t } from '../i18n/index.js'
import AnswerBoxes from './AnswerBoxes.jsx'
import ClockFace from './ClockFace.jsx'
import MoneyPile from './MoneyPile.jsx'
import { isOp, opText } from './ops.js'
import './ExerciseBody.css'

function Slot({ text, shake }) {
  return (
    <span className={`body-slot ${text ? 'body-slot--filled' : ''} ${shake ? 'body-slot--shake' : ''}`} aria-live="polite">
      <span className="visually-hidden">{t('exercise.answerSlot')}: </span>
      {text || '?'}
    </span>
  )
}

// Numerele, semnele (+ − × : =) și unitățile de măsură („cm”, „kg”) arată diferit.
const isUnit = (token) => typeof token === 'string' && !isOp(token)
const tokenClass = (token) => (typeof token === 'number' ? 'body-number' : isUnit(token) ? 'body-unit' : 'body-op')

// O unitate stă lipită de ce e înaintea ei („34 cm”, „? kg”), ca rândul să nu se rupă între ele.
function groupUnits(tokens) {
  const groups = []
  tokens.forEach((token, i) => {
    if (isUnit(token) && groups.length > 0) groups.at(-1).push({ token, i })
    else groups.push([{ token, i }])
  })
  return groups
}

// Doar calculele au un loc gol (`null`) pentru răspuns.
const hasSlot = (body) => body.kind === 'expr' && body.tokens.includes(null)

export default function ExerciseBody({ body, answer = null, choiceText, shake }) {
  const boxes = answer && <AnswerBoxes {...answer} shake={shake} />
  const content = <BodyContent body={body} boxes={boxes} choiceText={choiceText} shake={shake} />
  if (!answer || hasSlot(body)) return content
  return (
    <div className="body-with-answer">
      {content}
      <p className="body-expr body-answer">
        {boxes}
      </p>
    </div>
  )
}

function BodyContent({ body, boxes, choiceText, shake }) {
  switch (body.kind) {
    case 'expr': {
      const element = (token, i) =>
        token === null ? (
          <Fragment key={i}>{boxes ?? <Slot shake={shake} />}</Fragment>
        ) : (
          <span key={i} className={tokenClass(token)}>
            {isOp(token) ? opText(token) : token}
          </span>
        )
      return (
        <p className="body-expr">
          {groupUnits(body.tokens).map((group) =>
            group.length === 1 ? (
              element(group[0].token, group[0].i)
            ) : (
              <span key={group[0].i} className="body-group">
                {group.map(({ token, i }) => element(token, i))}
              </span>
            ),
          )}
        </p>
      )
    }
    case 'compare':
      return (
        <p className="body-expr">
          <span className="body-number">{body.left}</span>
          <Slot text={choiceText} shake={shake} />
          <span className="body-number">{body.right}</span>
        </p>
      )
    case 'places':
      return (
        <div className="body-places">
          {[
            ['hundred', body.hundreds],
            ['ten', body.tens],
            ['unit', body.units],
          ]
            .filter(([, n]) => n !== undefined)
            .map(([which, n]) => (
              <span key={which} className={`body-place body-place--${which}`}>
                {t('body.place', { n, which })}
              </span>
            ))}
        </div>
      )
    case 'number':
      return <p className="body-expr body-number body-number--big">{body.value}</p>
    case 'text':
      return <p className="body-text">{t(body.key, body.params)}</p>
    case 'clock':
      return <ClockFace h={body.h} m={body.m} label={t('body.clock')} />
    case 'money':
      return (
        <div className="body-money">
          <MoneyPile items={body.items} />
          {body.caption && <p className="body-text">{render(body.caption)}</p>}
        </div>
      )
    default:
      return null
  }
}
