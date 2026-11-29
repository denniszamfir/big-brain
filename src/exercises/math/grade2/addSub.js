// Capitolele 2 (adunare/scădere 0–100), 4 (adunare 100–1000, scădere fără împrumut)
// și 5 (scădere cu împrumut, numărul necunoscut).
import { digitsOf, makeExercise, msg, numberAnswer } from '../../build.js'

// Caută numere până găsește o pereche care respectă condiția (dificultatea cerută).
function findPair(rng, makePair, accept) {
  for (let attempt = 0; attempt < 10000; attempt++) {
    const pair = makePair()
    if (accept(pair)) return pair
  }
  throw new Error('Nu am găsit o pereche potrivită')
}

const compute = (skillId, a, op, b, result, hint) =>
  makeExercise(skillId, `${a}${op}${b}`, {
    prompt: msg('prompt.compute'),
    body: { kind: 'expr', tokens: [a, op, b, '=', null] },
    answer: numberAnswer(result),
    hint,
  })

// --- Calcul mintal până la 100 ---

// Pași pentru adunare: zecile, unitățile, apoi împreună.
function mentalAddHint(a, b) {
  const x = digitsOf(a)
  const y = digitsOf(b)
  const tens = (x.t + y.t) * 10
  const units = x.u + y.u
  return [
    msg('hint.mental.addTens', { a: x.t * 10, b: y.t * 10, r: tens }),
    msg('hint.mental.addUnits', { a: x.u, b: y.u, r: units }),
    msg('hint.mental.addJoin', { a: tens, b: units }),
  ]
}

// Pași pentru scădere: scazi zecile întregi ale scăzătorului, apoi unitățile.
function mentalSubHint(a, b) {
  const y = digitsOf(b)
  const afterTens = a - y.t * 10
  return [msg('hint.mental.subTens', { a, b: y.t * 10, r: afterTens }), msg('hint.mental.subUnits', { a: afterTens, b: y.u })]
}

function add100(rng, carry) {
  const [a, b] = findPair(
    rng,
    () => [rng.int(10, 89), rng.int(10, 89)],
    ([a, b]) => a + b <= 100 && (a % 10) + (b % 10) >= 10 === carry,
  )
  return compute(carry ? 'math.g2.add100.carry' : 'math.g2.add100.noCarry', a, '+', b, a + b, mentalAddHint(a, b))
}

function sub100(rng, borrow) {
  const [a, b] = findPair(
    rng,
    () => [rng.int(20, 99), rng.int(10, 89)],
    ([a, b]) => b < a && a % 10 < b % 10 === borrow,
  )
  return compute(borrow ? 'math.g2.sub100.borrow' : 'math.g2.sub100.noBorrow', a, '-', b, a - b, mentalSubHint(a, b))
}

export const add100NoCarry = (rng) => add100(rng, false)
export const add100Carry = (rng) => add100(rng, true)
export const sub100NoBorrow = (rng) => sub100(rng, false)
export const sub100Borrow = (rng) => sub100(rng, true)

// --- Calcul în scris până la 1000 ---

// Ce treceri peste ordin are o adunare: { units, tens }.
export function carriesOf(a, b) {
  const x = digitsOf(a)
  const y = digitsOf(b)
  const units = x.u + y.u >= 10
  const tens = x.t + y.t + (units ? 1 : 0) >= 10
  return { units, tens }
}

// Ce împrumuturi are o scădere: { tens } = împrumut la zeci, { hundreds } = la sute.
export function borrowsOf(a, b) {
  const x = digitsOf(a)
  const y = digitsOf(b)
  const tens = x.u < y.u
  const hundreds = x.t - (tens ? 1 : 0) < y.t
  return { tens, hundreds }
}

function writtenAddHint(a, b) {
  const x = digitsOf(a)
  const y = digitsOf(b)
  const steps = []
  const us = x.u + y.u
  steps.push(msg('hint.written.units', { a: x.u, b: y.u, r: us }))
  if (us >= 10) steps.push(msg('hint.written.keep', { d: us - 10 }))
  const ts = x.t + y.t + (us >= 10 ? 1 : 0)
  steps.push(msg(us >= 10 ? 'hint.written.tensCarry' : 'hint.written.tens', { a: x.t, b: y.t, r: ts }))
  if (ts >= 10) steps.push(msg('hint.written.keep', { d: ts - 10 }))
  const hs = x.h + y.h + (ts >= 10 ? 1 : 0)
  steps.push(msg(ts >= 10 ? 'hint.written.hundredsCarry' : 'hint.written.hundreds', { a: x.h, b: y.h, r: hs }))
  return steps
}

function writtenSubHint(a, b) {
  const x = digitsOf(a)
  const y = digitsOf(b)
  const { tens: borrowTens, hundreds: borrowHundreds } = borrowsOf(a, b)
  const steps = []
  if (borrowTens) {
    steps.push(msg('hint.writtenSub.borrowUnits', { a: x.u, b: y.u, a10: x.u + 10, r: x.u + 10 - y.u }))
  } else {
    steps.push(msg('hint.writtenSub.units', { a: x.u, b: y.u, r: x.u - y.u }))
  }
  const tensLeft = x.t - (borrowTens ? 1 : 0)
  if (borrowTens) steps.push(msg('hint.writtenSub.lentTens', { r: tensLeft }))
  if (borrowHundreds) {
    steps.push(msg('hint.writtenSub.borrowTens', { a: tensLeft, b: y.t, a10: tensLeft + 10, r: tensLeft + 10 - y.t }))
  } else {
    steps.push(msg('hint.writtenSub.tens', { a: tensLeft, b: y.t, r: tensLeft - y.t }))
  }
  const hundredsLeft = x.h - (borrowHundreds ? 1 : 0)
  if (borrowHundreds) steps.push(msg('hint.writtenSub.lentHundreds', { r: hundredsLeft }))
  steps.push(msg('hint.writtenSub.hundreds', { a: hundredsLeft, b: y.h, r: hundredsLeft - y.h }))
  return steps
}

// Al doilea număr e de obicei de trei cifre, uneori de două (ex. 347 + 58).
const secondOperand = (rng) => (rng.chance(0.25) ? rng.int(10, 99) : rng.int(100, 899))

function add1000(rng, skill, wantUnits, wantTens) {
  const [a, b] = findPair(
    rng,
    () => [rng.int(100, 899), secondOperand(rng)],
    ([a, b]) => {
      const c = carriesOf(a, b)
      return a + b <= 999 && c.units === wantUnits && c.tens === wantTens
    },
  )
  return compute(`math.g2.add1000.${skill}`, a, '+', b, a + b, writtenAddHint(a, b))
}

function sub1000(rng, skill, wantTens, wantHundreds) {
  const [a, b] = findPair(
    rng,
    () => [rng.int(100, 999), secondOperand(rng)],
    ([a, b]) => {
      const x = digitsOf(a)
      const br = borrowsOf(a, b)
      // Fără „împrumut prin zero” (ex. 302 − 47) în prima versiune.
      const throughZero = br.tens && x.t === 0
      return b < a && !throughZero && br.tens === wantTens && br.hundreds === wantHundreds
    },
  )
  return compute(`math.g2.sub1000.${skill}`, a, '-', b, a - b, writtenSubHint(a, b))
}

export const add1000NoCarry = (rng) => add1000(rng, 'noCarry', false, false)
export const add1000CarryUnits = (rng) => add1000(rng, 'carryUnits', true, false)
export const add1000CarryTens = (rng) => add1000(rng, 'carryTens', false, true)
export const add1000CarryBoth = (rng) => add1000(rng, 'carryBoth', true, true)
export const sub1000NoBorrow = (rng) => sub1000(rng, 'noBorrow', false, false)
export const sub1000BorrowTens = (rng) => sub1000(rng, 'borrowTens', true, false)
export const sub1000BorrowHundreds = (rng) => sub1000(rng, 'borrowHundreds', false, true)
export const sub1000BorrowBoth = (rng) => sub1000(rng, 'borrowBoth', true, true)

// --- Aflarea numărului necunoscut ---

export function missing(rng) {
  const form = rng.pick(['addLeft', 'addRight', 'minuend', 'subtrahend'])
  const small = rng.int(10, 499)
  const big = small + rng.int(10, 499)
  let tokens, value, hint
  if (form === 'addLeft' || form === 'addRight') {
    // small + (big − small) = big
    const known = small
    const unknown = big - small
    tokens = form === 'addLeft' ? [null, '+', known, '=', big] : [known, '+', null, '=', big]
    value = unknown
    hint = [msg('hint.missing.addend', { sum: big, known })]
  } else if (form === 'minuend') {
    // ? − small = big − small
    const diff = big - small
    tokens = [null, '-', small, '=', diff]
    value = big
    hint = [msg('hint.missing.minuend', { diff, sub: small })]
  } else {
    // big − ? = small
    tokens = [big, '-', null, '=', small]
    value = big - small
    hint = [msg('hint.missing.subtrahend', { minuend: big, diff: small })]
  }
  return makeExercise('math.g2.missing', tokens.map((x) => (x === null ? '?' : x)).join(''), {
    prompt: msg('prompt.missing'),
    body: { kind: 'expr', tokens },
    answer: numberAnswer(value),
    hint,
  })
}
