// Înmulțirea și împărțirea: tabla până la 10 × 10 (rezultate până la 100), numărul necunoscut,
// probleme cu o operație și „de n ori mai mult / mai puțin”.
// În calcule, „*” se afișează „×”, iar „/” se afișează „:” (sau „÷” în engleză), vezi components/ops.js.
import { NAMES, NOUN_IDS } from '../../../i18n/shared.js'
import { makeExercise, msg, numberAnswer } from '../../build.js'

// Indiciul pentru a × b: cu 0 și 1 e o regulă; până la 5 ori, adunare repetată (3 × 4 = 4 + 4 + 4);
// peste 5, despărțit în bucăți ușoare (7 × 8 = 5 × 8 + 2 × 8 = 40 + 16).
export function timesHint(a, b) {
  if (a === 0 || b === 0) return [msg('hint.mul.zero')]
  if (a === 1 || b === 1) return [msg('hint.mul.one')]
  if (a <= 5) return [msg('hint.mul.repeat', { a, b, sum: Array(a).fill(b).join(' + ') })]
  return [msg('hint.mul.split', { a, b, rest: a - 5, five: 5 * b, more: (a - 5) * b })]
}

const twoNames = (rng) => rng.shuffle(NAMES).slice(0, 2)

// Un factor din tablă: de obicei 2–10; 0 și 1 doar uneori (sunt reguli, nu tablă de exersat).
const factor = (rng) => (rng.chance(0.1) ? rng.int(0, 1) : rng.int(2, 10))

export function mulTable(rng) {
  const a = factor(rng)
  const b = factor(rng)
  return makeExercise('math.g2.mul.table', `${a}x${b}`, {
    prompt: msg('prompt.compute'),
    body: { kind: 'expr', tokens: [a, '*', b, '=', null] },
    answer: numberAnswer(a * b),
    hint: timesHint(a, b),
  })
}

// ? × 4 = 20 sau 6 × ? = 42. Fără 0, ca răspunsul să fie unul singur (? × 0 = 0 merge cu orice).
export function mulMissing(rng) {
  const a = rng.int(1, 10)
  const b = rng.int(1, 10)
  const left = rng.chance(0.5)
  const known = left ? b : a
  return makeExercise('math.g2.mul.missing', `${left ? '?' : a}x${left ? b : '?'}=${a * b}`, {
    prompt: msg('prompt.missing'),
    body: { kind: 'expr', tokens: left ? [null, '*', b, '=', a * b] : [a, '*', null, '=', a * b] },
    answer: numberAnswer(left ? a : b),
    hint:
      known === 1
        ? [msg('hint.mul.one')]
        : [msg('hint.mul.countBy', { k: known, p: a * b }), msg('hint.mul.check', { k: known, p: a * b })],
  })
}

// „Ana are 5 cutii cu câte 4 creioane.” Cel puțin 2 cutii și 2 pe cutie, ca textul să fie la plural.
export function mulProblem(rng) {
  const a = rng.int(2, 10)
  const b = rng.int(2, 10)
  const noun = rng.pick(NOUN_IDS)
  const [name] = twoNames(rng)
  return makeExercise('math.g2.mul.problems', `${a}x${b}-${noun}`, {
    prompt: msg('prompt.problem'),
    body: { kind: 'text', key: 'problem.mulGroups', params: { name, a, b, noun } },
    answer: numberAnswer(a * b),
    hint: [msg('hint.mul.groups', { a, b })],
  })
}

// „Ana are 6 mere. Mihai are de 3 ori mai multe.” (de 2–5 ori, rezultat până la 100)
export function mulTimesMore(rng) {
  const k = rng.int(2, 5)
  const a = rng.int(2, Math.min(20, Math.floor(100 / k)))
  const noun = rng.pick(NOUN_IDS)
  const [name, name2] = twoNames(rng)
  return makeExercise('math.g2.mul.timesMore', `${a}x${k}-${noun}`, {
    prompt: msg('prompt.problem'),
    body: { kind: 'text', key: 'problem.timesMore', params: { name, name2, a, k, noun } },
    answer: numberAnswer(a * k),
    hint: [msg('hint.mul.timesMore', { a, k })],
  })
}

// Împărțirile se construiesc din înmulțiri (cât × împărțitor = deîmpărțit), deci ies mereu exact,
// iar împărțitorul nu e niciodată 0.
function divTableHint(p, b, q) {
  if (q === 0) return [msg('hint.div.zero')]
  if (b === 1) return [msg('hint.div.one')]
  return [msg('hint.div.think', { p, b }), msg('hint.div.fact', { b, q, p })]
}

export function divTable(rng) {
  const b = Math.max(1, factor(rng))
  const q = factor(rng)
  const p = q * b
  return makeExercise('math.g2.div.table', `${p}/${b}`, {
    prompt: msg('prompt.compute'),
    body: { kind: 'expr', tokens: [p, '/', b, '=', null] },
    answer: numberAnswer(q),
    hint: divTableHint(p, b, q),
  })
}

// ? : 4 = 5 (deîmpărțitul, prin înmulțire) sau 36 : ? = 6 (împărțitorul, prin împărțire). Fără 0.
export function divMissing(rng) {
  const b = rng.int(1, 10)
  const q = rng.int(1, 10)
  const p = q * b
  if (rng.chance(0.5)) {
    return makeExercise('math.g2.div.missing', `?/${b}=${q}`, {
      prompt: msg('prompt.missing'),
      body: { kind: 'expr', tokens: [null, '/', b, '=', q] },
      answer: numberAnswer(p),
      hint: [msg('hint.div.dividend', { q, b })],
    })
  }
  return makeExercise('math.g2.div.missing', `${p}/?=${q}`, {
    prompt: msg('prompt.missing'),
    body: { kind: 'expr', tokens: [p, '/', null, '=', q] },
    answer: numberAnswer(b),
    hint: [msg('hint.div.divisor', { p, q })],
  })
}

// „20 de bomboane se împart în mod egal la 4 copii.” (2–10 copii, fiecare primește 2–10)
export function divProblem(rng) {
  const k = rng.int(2, 10)
  const q = rng.int(2, 10)
  const noun = rng.pick(NOUN_IDS)
  return makeExercise('math.g2.div.problems', `${q * k}/${k}-${noun}`, {
    prompt: msg('prompt.problem'),
    body: { kind: 'text', key: 'problem.divShare', params: { p: q * k, k, noun } },
    answer: numberAnswer(q),
    hint: [msg('hint.div.share', { p: q * k, k })],
  })
}

// „Ana are 24 de flori. Mihai are de 3 ori mai puține.” (de 2–5 ori, cel mult 100)
export function divTimesLess(rng) {
  const k = rng.int(2, 5)
  const q = rng.int(2, Math.min(20, Math.floor(100 / k)))
  const noun = rng.pick(NOUN_IDS)
  const [name, name2] = twoNames(rng)
  return makeExercise('math.g2.div.timesLess', `${q * k}/${k}-${noun}`, {
    prompt: msg('prompt.problem'),
    body: { kind: 'text', key: 'problem.timesLess', params: { name, name2, a: q * k, k, noun } },
    answer: numberAnswer(q),
    hint: [msg('hint.div.timesLess', { a: q * k, k })],
  })
}
