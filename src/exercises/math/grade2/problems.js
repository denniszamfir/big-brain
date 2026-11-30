// Capitolul 5: probleme cu o operație (adunare sau scădere), rezultate până la 1000.
// Textul problemelor e în fișierele de limbă (problem.* din ro.js și en.js), cu gramatica fiecăreia.
import { NAMES, NOUN_IDS } from '../../../i18n/shared.js'
import { makeExercise, msg, numberAnswer } from '../../build.js'

// Tip de problemă → operația și indiciul.
const KINDS = {
  gain: { op: '+', hint: 'hint.problem.add' },
  twoShelves: { op: '+', hint: 'hint.problem.add' },
  more: { op: '+', hint: 'hint.problem.more' },
  giveAway: { op: '-', hint: 'hint.problem.sub' },
  less: { op: '-', hint: 'hint.problem.less' },
  difference: { op: '-', hint: 'hint.problem.difference' },
}

export const PROBLEM_KINDS = Object.keys(KINDS)

export function problemOneOp(rng) {
  const kind = rng.pick(PROBLEM_KINDS)
  const { op, hint } = KINDS[kind]
  const noun = rng.pick(NOUN_IDS)
  const [name, name2] = rng.shuffle(NAMES)

  let a, b
  if (op === '+') {
    a = rng.int(20, 600)
    b = rng.int(10, Math.min(399, 999 - a))
  } else {
    a = rng.int(50, 999)
    b = rng.int(10, a - 5)
  }
  const value = op === '+' ? a + b : a - b

  return makeExercise('math.g2.problems.oneOp', `${kind}-${a}-${b}-${noun}`, {
    prompt: msg('prompt.problem'),
    body: { kind: 'text', key: `problem.${kind}`, params: { name, name2, a, b, noun } },
    answer: numberAnswer(value),
    hint: [msg(hint, { a, b })],
  })
}
