// Un exercițiu salvat, scris pe un singur rând (pentru greșelile din panoul părinților).
// ExerciseBody desenează același exercițiu mare, pentru ecranul de exerciții.
import { render, t } from '../i18n/index.js'
import { isOp, opText } from './ops.js'
import { optionLabel } from './optionLabel.js'

// „47 + 38 = ?”, „45 ? 54”, „3 sute, 4 zeci, 7 unități”, „21”, textul problemei, „ceasul arată 3:15”,
// „50 de lei + 1 leu”.
export function exerciseText(body) {
  switch (body.kind) {
    case 'expr':
      return body.tokens.map((token) => (token === null ? '?' : isOp(token) ? opText(token) : String(token))).join(' ')
    case 'compare':
      return `${body.left} ? ${body.right}`
    case 'places':
      return [
        ['hundred', body.hundreds],
        ['ten', body.tens],
        ['unit', body.units],
      ]
        .filter(([, n]) => n !== undefined)
        .map(([which, n]) => t('body.place', { n, which }))
        .join(', ')
    case 'number':
      return String(body.value)
    case 'text':
      return t(body.key, body.params)
    case 'clock':
      return t('body.clockText', { time: `${body.h}:${String(body.m).padStart(2, '0')}` })
    case 'money':
      return body.caption ? render(body.caption) : body.items.map((item) => t('body.moneyAmount', item)).join(' + ')
    default:
      return ''
  }
}

// Un răspuns, ca text: numărul tastat sau varianta aleasă (după index).
export function answerText(answer, value) {
  if (answer.kind === 'choice') return optionLabel(answer.options[value])
  return String(value)
}

// Răspunsul corect al exercițiului, ca text.
export const correctText = (answer) => answerText(answer, answer.kind === 'choice' ? answer.correct : answer.value)

// O greșeală salvată, gata de afișat. Întoarce null dacă nu se mai poate citi (ex. salvată de o
// versiune mai veche, cu un text care între timp s-a schimbat), ca panoul să nu se strice.
export function describeMistake(mistake) {
  try {
    return {
      prompt: t(mistake.prompt.key, mistake.prompt.params),
      body: exerciseText(mistake.body),
      given: answerText(mistake.answer, mistake.given),
      correct: correctText(mistake.answer),
      at: typeof mistake.at === 'number' ? mistake.at : null,
    }
  } catch {
    return null
  }
}
