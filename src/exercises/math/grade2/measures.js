// Măsurători: unitatea potrivită (cm, m, l, kg), calcule cu unități și metri în centimetri.
// Unitățile se scriu la fel în română și în engleză.
import { MEASURE_ITEM_IDS } from '../../../i18n/shared.js'
import { choiceAnswer, makeExercise, msg, numberAnswer } from '../../build.js'

// Variantele, mereu în aceeași ordine: întâi lungimile (mic, mare), apoi lichidele, apoi greutatea.
export const UNITS = ['cm', 'm', 'l', 'kg']

// Unitatea potrivită pentru fiecare lucru. Am ales doar lucruri la care e un singur răspuns bun
// (un creion: cm, nu m; o stradă: m, nu cm).
export const ITEM_UNITS = {
  pencil: 'cm',
  book: 'cm',
  eraser: 'cm',
  street: 'm',
  pool: 'm',
  yard: 'm',
  bucket: 'l',
  bottle: 'l',
  aquarium: 'l',
  melon: 'kg',
  potatoes: 'kg',
  suitcase: 'kg',
}

export function measureUnit(rng) {
  const item = rng.pick(MEASURE_ITEM_IDS)
  const unit = ITEM_UNITS[item]
  return makeExercise('math.g2.measure.unit', item, {
    prompt: msg('prompt.measureUnit', { item }),
    body: { kind: 'none' },
    answer: choiceAnswer(rng, unit, UNITS, { shuffle: false }),
    hint: [msg('hint.measure.kinds'), msg(`hint.measure.${unit}`)],
  })
}

export function measureCompute(rng) {
  const unit = rng.pick(UNITS)
  const op = rng.pick(['+', '-'])
  let a, b
  if (op === '+') {
    a = rng.int(10, 80)
    b = rng.int(5, 100 - a)
  } else {
    a = rng.int(20, 100)
    b = rng.int(5, a - 5)
  }
  const value = op === '+' ? a + b : a - b
  return makeExercise('math.g2.measure.compute', `${a}${op}${b}${unit}`, {
    prompt: msg('prompt.compute'),
    body: { kind: 'expr', tokens: [a, unit, op, b, unit, '=', null, unit] },
    answer: numberAnswer(value),
    hint: [msg('hint.measure.sameUnit', { unit }), msg(op === '+' ? 'hint.measure.add' : 'hint.measure.sub', { a, b })],
  })
}

// „3 m = ? cm” sau „300 cm = ? m”, de la 1 la 9 metri. Fără înmulțire: 3 m = 100 + 100 + 100 cm.
export function measureConvert(rng) {
  const n = rng.int(1, 9)
  const toCm = rng.chance(0.5)
  const hint = [msg('hint.measure.meter')]
  if (n > 1) hint.push(msg('hint.measure.meters', { n, sum: Array(n).fill(100).join(' + ') }))
  return makeExercise('math.g2.measure.convert', toCm ? `${n}m` : `${n * 100}cm`, {
    prompt: msg(toCm ? 'prompt.measureToCm' : 'prompt.measureToM'),
    body: { kind: 'expr', tokens: toCm ? [n, 'm', '=', null, 'cm'] : [n * 100, 'cm', '=', null, 'm'] },
    answer: numberAnswer(toCm ? n * 100 : n),
    hint,
  })
}
