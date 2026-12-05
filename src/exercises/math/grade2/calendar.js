// Calendarul: zilele săptămânii, lunile anului și unitățile de timp (zile, luni, ore, minute).
// Zilele și lunile sunt numere (luni = 0, ianuarie = 0); fiecare limbă le scrie cu numele ei.
import { choiceAnswer, makeExercise, msg, numberAnswer } from '../../build.js'

const DAYS = 7
const MONTHS = 12

const wrap = (n, size) => ((n % size) + size) % size
const dayOption = (d) => msg('calendar.day', { d })
const monthOption = (m) => msg('calendar.month', { m })

// Variantele greșite: 3 vecini ai răspunsului corect (±1, ±2: cele mai dese greșeli),
// dar niciodată ziua sau luna din întrebare.
function neighbours(rng, correct, asked, size, option) {
  const around = [correct - 1, correct + 1, correct - 2, correct + 2].map((n) => wrap(n, size))
  const others = [...new Set(around)].filter((n) => n !== correct && n !== asked)
  return rng.shuffle(others).slice(0, 3).map(option)
}

// „Ce zi vine după marți?”, „Ce zi este înainte de marți?”, „Azi este luni. Ce zi va fi peste 2 zile?”
export function calendarDays(rng) {
  const kind = rng.pick(['after', 'before', 'later'])
  const d = rng.int(0, DAYS - 1)
  const step = kind === 'after' ? 1 : kind === 'before' ? -1 : rng.int(2, 3)
  const correct = wrap(d + step, DAYS)
  const wrong = neighbours(rng, correct, d, DAYS, dayOption)

  const hint = [msg('hint.calendar.week')]
  if (kind === 'later') hint.push(msg('hint.calendar.countDays', { d, n: step }))
  // Săptămâna a luat-o de la capăt: după duminică vine luni (sau invers).
  if (kind !== 'before' && correct < d) hint.push(msg('hint.calendar.afterSunday'))
  if (kind === 'before' && correct > d) hint.push(msg('hint.calendar.beforeMonday'))

  return makeExercise('math.g2.calendar.days', `${kind}-${d}-${step}`, {
    prompt: msg(`prompt.day.${kind}`, { d, n: step }),
    body: { kind: 'none' },
    answer: choiceAnswer(rng, dayOption(correct), wrong),
    hint,
  })
}

// „Ce lună vine după iulie?”, „Ce lună este înainte de iulie?”
export function calendarMonths(rng) {
  const kind = rng.pick(['after', 'before'])
  const m = rng.int(0, MONTHS - 1)
  const step = kind === 'after' ? 1 : -1
  const correct = wrap(m + step, MONTHS)
  const wrong = neighbours(rng, correct, m, MONTHS, monthOption)

  const hint = [msg('hint.calendar.months')]
  if (kind === 'after' && correct < m) hint.push(msg('hint.calendar.afterDecember'))
  if (kind === 'before' && correct > m) hint.push(msg('hint.calendar.beforeJanuary'))

  return makeExercise('math.g2.calendar.months', `${kind}-${m}`, {
    prompt: msg(`prompt.month.${kind}`, { m }),
    body: { kind: 'none' },
    answer: choiceAnswer(rng, monthOption(correct), wrong),
    hint,
  })
}

// Câte zile, luni, ore, minute. Multiplii se fac prin adunare (7 + 7 + 7), nu prin înmulțire.
const UNIT_FACTS = {
  daysInWeek: { value: 7, hint: 'hint.calendar.weekDays' },
  monthsInYear: { value: 12, hint: 'hint.calendar.yearMonths' },
  hoursInDay: { value: 24, hint: 'hint.calendar.dayHours' },
  minutesInHour: { value: 60, hint: 'hint.calendar.hourMinutes' },
}

export function calendarUnits(rng) {
  const kind = rng.pick(['fact', 'weeks', 'years', 'weekAndDays'])
  if (kind === 'fact') {
    const fact = rng.pick(Object.keys(UNIT_FACTS))
    return makeExercise('math.g2.calendar.units', fact, {
      prompt: msg(`prompt.${fact}`),
      body: { kind: 'none' },
      answer: numberAnswer(UNIT_FACTS[fact].value),
      hint: [msg(UNIT_FACTS[fact].hint)],
    })
  }
  if (kind === 'weekAndDays') {
    const n = rng.int(1, 6)
    return makeExercise('math.g2.calendar.units', `weekAnd${n}`, {
      prompt: msg('prompt.weekAndDays', { n }),
      body: { kind: 'none' },
      answer: numberAnswer(7 + n),
      hint: [msg('hint.calendar.weekDays'), msg('hint.calendar.sum', { sum: `7 + ${n}` })],
    })
  }
  const [per, max, factHint] = kind === 'weeks' ? [7, 4, 'hint.calendar.weekDays'] : [12, 3, 'hint.calendar.yearMonths']
  const n = rng.int(2, max)
  return makeExercise('math.g2.calendar.units', `${kind}${n}`, {
    prompt: msg(kind === 'weeks' ? 'prompt.daysInWeeks' : 'prompt.monthsInYears', { n }),
    body: { kind: 'none' },
    answer: numberAnswer(per * n),
    hint: [msg(factHint), msg('hint.calendar.sum', { sum: Array(n).fill(per).join(' + ') })],
  })
}
