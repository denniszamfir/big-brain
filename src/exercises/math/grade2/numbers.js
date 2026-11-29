// Capitolele 1 (numerele 0–100) și 3 (numerele 100–1000).
// Fiecare generator primește un rng (src/exercises/rng.js) și întoarce un exercițiu.
import { choiceAnswer, digitsOf, makeExercise, msg, numberAnswer } from '../../build.js'

const COMPARE_SIGNS = ['<', '=', '>']
const sign = (a, b) => (a < b ? '<' : a > b ? '>' : '=')

// --- Formarea numerelor ---

export function form100(rng) {
  const t = rng.int(1, 9)
  const u = rng.int(0, 9)
  return makeExercise('math.g2.num100.form', `${t}-${u}`, {
    prompt: msg('prompt.formNumber'),
    body: { kind: 'places', tens: t, units: u },
    answer: numberAnswer(10 * t + u),
    hint: [msg('hint.place.form2', { t, u })],
  })
}

export function form1000(rng) {
  const h = rng.int(1, 9)
  const t = rng.int(0, 9)
  const u = rng.int(0, 9)
  return makeExercise('math.g2.num1000.form', `${h}-${t}-${u}`, {
    prompt: msg('prompt.formNumber'),
    body: { kind: 'places', hundreds: h, tens: t, units: u },
    answer: numberAnswer(100 * h + 10 * t + u),
    hint: [msg('hint.place.form3', { h, t, u })],
  })
}

// --- Câte sute / zeci / unități are numărul ---

export function digits100(rng) {
  const n = rng.int(10, 99)
  const { t, u } = digitsOf(n)
  const ask = rng.pick(['Tens', 'Units'])
  return makeExercise('math.g2.num100.digits', `${n}-${ask}`, {
    prompt: msg(`prompt.digit${ask}`, { n }),
    body: { kind: 'number', value: n },
    answer: numberAnswer(ask === 'Tens' ? t : u),
    hint: [msg('hint.place.digits2', { n, t, u })],
  })
}

export function digits1000(rng) {
  const n = rng.int(100, 999)
  const { h, t, u } = digitsOf(n)
  const ask = rng.pick(['Hundreds', 'Tens', 'Units'])
  const value = { Hundreds: h, Tens: t, Units: u }[ask]
  return makeExercise('math.g2.num1000.digits', `${n}-${ask}`, {
    prompt: msg(`prompt.digit${ask}`, { n }),
    body: { kind: 'number', value: n },
    answer: numberAnswer(value),
    hint: [msg('hint.place.digits3', { n, h, t, u })],
  })
}

// --- Comparare ---

// Numere „apropiate” des, ca exercițiul să ceară atenție la cifre, nu doar la mărime.
export function compare100(rng) {
  const a = rng.int(0, 100)
  let b
  const mode = rng.next()
  if (mode < 0.12) b = a
  else if (mode < 0.6 && a < 100) b = Math.floor(a / 10) * 10 + rng.int(0, 9)
  else b = rng.int(0, 100)
  return makeExercise('math.g2.num100.compare', `${a}-${b}`, {
    prompt: msg('prompt.compare'),
    body: { kind: 'compare', left: a, right: b },
    answer: choiceAnswer(rng, sign(a, b), COMPARE_SIGNS, { shuffle: false }),
    hint: [msg('hint.compare.order2'), msg('hint.compare.signs')],
  })
}

export function compare1000(rng) {
  const a = rng.int(100, 999)
  let b
  const mode = rng.next()
  if (mode < 0.1) b = a
  else if (mode < 0.35) b = Math.floor(a / 10) * 10 + rng.int(0, 9) // aceleași sute și zeci
  else if (mode < 0.7) b = Math.floor(a / 100) * 100 + rng.int(0, 99) // aceleași sute
  else b = rng.int(100, 999)
  return makeExercise('math.g2.num1000.compare', `${a}-${b}`, {
    prompt: msg('prompt.compare'),
    body: { kind: 'compare', left: a, right: b },
    answer: choiceAnswer(rng, sign(a, b), COMPARE_SIGNS, { shuffle: false }),
    hint: [msg('hint.compare.order3'), msg('hint.compare.signs')],
  })
}

// --- Ordonare ---

export function order1000(rng) {
  const hundreds = rng.int(1, 8)
  const numbers = new Set()
  while (numbers.size < 3) numbers.add(hundreds * 100 + rng.int(0, 199))
  const values = [...numbers]
  const ascending = rng.chance(0.5)
  const sorted = [...values].sort((x, y) => (ascending ? x - y : y - x))
  const others = []
  while (others.length < 3) {
    const candidate = rng.shuffle(values)
    const key = candidate.join(',')
    if (key !== sorted.join(',') && !others.some((o) => o.join(',') === key)) others.push(candidate)
  }
  return makeExercise('math.g2.num1000.order', `${sorted.join('-')}-${ascending ? 'asc' : 'desc'}`, {
    prompt: msg(ascending ? 'prompt.orderAsc' : 'prompt.orderDesc'),
    body: { kind: 'none' },
    answer: choiceAnswer(rng, sorted, others),
    hint: [msg('hint.order.compare'), msg(ascending ? 'hint.order.asc' : 'hint.order.desc')],
  })
}

// --- Par / impar ---

function parity(skillId, n, rng) {
  const { u } = digitsOf(n)
  return makeExercise(skillId, `${n}`, {
    prompt: msg('prompt.parity', { n }),
    body: { kind: 'number', value: n },
    answer: choiceAnswer(rng, n % 2 === 0 ? 'even' : 'odd', ['even', 'odd'], { shuffle: false }),
    hint: [msg('hint.parity.lastDigit', { u }), msg('hint.parity.rule')],
  })
}

export const parity100 = (rng) => parity('math.g2.num100.parity', rng.int(0, 100), rng)
export const parity1000 = (rng) => parity('math.g2.num1000.parity', rng.int(100, 1000), rng)

// --- Rotunjire ---

function roundTo(skillId, n, step) {
  const low = Math.floor(n / step) * step
  const high = low + step
  const decidingDigit = step === 10 ? n % 10 : Math.floor(n / 10) % 10
  const result = decidingDigit >= 5 ? high : low
  return makeExercise(skillId, `${n}`, {
    prompt: msg(step === 10 ? 'prompt.roundTens' : 'prompt.roundHundreds', { n }),
    body: { kind: 'number', value: n },
    answer: numberAnswer(result),
    hint: [
      msg('hint.round.between', { n, low, high }),
      msg(step === 10 ? 'hint.round.ruleTens' : 'hint.round.ruleHundreds', { d: decidingDigit }),
    ],
  })
}

// Fără multipli exacți (nu e nimic de rotunjit).
function notMultipleOf(rng, min, max, step) {
  let n
  do n = rng.int(min, max)
  while (n % step === 0)
  return n
}

export const round100 = (rng) => roundTo('math.g2.num100.round', notMultipleOf(rng, 11, 99, 10), 10)
export const roundTens1000 = (rng) => roundTo('math.g2.num1000.roundTens', notMultipleOf(rng, 101, 999, 10), 10)
export const roundHundreds1000 = (rng) =>
  roundTo('math.g2.num1000.roundHundreds', notMultipleOf(rng, 101, 999, 100), 100)

// --- Predecesor / succesor ---

export function neighbors100(rng) {
  const n = rng.int(1, 99)
  const before = rng.chance(0.5)
  return makeExercise('math.g2.num100.neighbors', `${n}-${before ? 'pred' : 'succ'}`, {
    prompt: msg(before ? 'prompt.predecessor' : 'prompt.successor', { n }),
    body: { kind: 'number', value: n },
    answer: numberAnswer(before ? n - 1 : n + 1),
    hint: [msg(before ? 'hint.neighbor.predecessor' : 'hint.neighbor.successor', { n })],
  })
}
