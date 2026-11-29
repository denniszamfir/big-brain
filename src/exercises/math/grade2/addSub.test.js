// Pe 10.000 de seed-uri: rezultatul, intervalele și dificultatea (trecere/împrumut),
// verificate cu calcule scrise separat de generator.
import { describe, expect, it } from 'vitest'
import { createRng } from '../../rng.js'
import * as gen from './addSub.js'

const SEEDS = 10000
const forSeeds = (fn) => {
  for (let seed = 1; seed <= SEEDS; seed++) fn(createRng(seed))
}
const digit = (n, place) => Math.floor(n / place) % 10
const operands = (ex) => ({ a: ex.body.tokens[0], op: ex.body.tokens[1], b: ex.body.tokens[2] })

describe('până la 100 (capitolul 2)', () => {
  it.each([
    ['add100NoCarry', false],
    ['add100Carry', true],
  ])('%s', (name, carry) => {
    forSeeds((rng) => {
      const ex = gen[name](rng)
      const { a, op, b } = operands(ex)
      expect(op).toBe('+')
      expect(ex.answer.value).toBe(a + b)
      expect(a + b).toBeLessThanOrEqual(100)
      expect(digit(a, 1) + digit(b, 1) >= 10).toBe(carry)
    })
  })

  it.each([
    ['sub100NoBorrow', false],
    ['sub100Borrow', true],
  ])('%s', (name, borrow) => {
    forSeeds((rng) => {
      const ex = gen[name](rng)
      const { a, op, b } = operands(ex)
      expect(op).toBe('-')
      expect(ex.answer.value).toBe(a - b)
      expect(ex.answer.value).toBeGreaterThan(0)
      expect(a).toBeLessThanOrEqual(100)
      expect(digit(a, 1) < digit(b, 1)).toBe(borrow)
    })
  })
})

describe('până la 1000, în scris (capitolele 4 și 5)', () => {
  it.each([
    ['add1000NoCarry', false, false],
    ['add1000CarryUnits', true, false],
    ['add1000CarryTens', false, true],
    ['add1000CarryBoth', true, true],
  ])('%s', (name, units, tens) => {
    forSeeds((rng) => {
      const ex = gen[name](rng)
      const { a, op, b } = operands(ex)
      expect(op).toBe('+')
      expect(ex.answer.value).toBe(a + b)
      expect(a).toBeGreaterThanOrEqual(100)
      expect(a + b).toBeLessThanOrEqual(999)
      const unitsCarry = digit(a, 1) + digit(b, 1) >= 10
      const tensCarry = digit(a, 10) + digit(b, 10) + (unitsCarry ? 1 : 0) >= 10
      expect(unitsCarry).toBe(units)
      expect(tensCarry).toBe(tens)
    })
  })

  it.each([
    ['sub1000NoBorrow', false, false],
    ['sub1000BorrowTens', true, false],
    ['sub1000BorrowHundreds', false, true],
    ['sub1000BorrowBoth', true, true],
  ])('%s', (name, fromTens, fromHundreds) => {
    forSeeds((rng) => {
      const ex = gen[name](rng)
      const { a, op, b } = operands(ex)
      expect(op).toBe('-')
      expect(ex.answer.value).toBe(a - b)
      expect(ex.answer.value).toBeGreaterThan(0)
      expect(a).toBeLessThanOrEqual(999)
      const borrowUnits = digit(a, 1) < digit(b, 1)
      const borrowTensDigit = digit(a, 10) - (borrowUnits ? 1 : 0) < digit(b, 10)
      expect(borrowUnits).toBe(fromTens)
      expect(borrowTensDigit).toBe(fromHundreds)
    })
  })

  it('indiciul de adunare în scris ajunge la rezultatul corect', () => {
    forSeeds((rng) => {
      const ex = gen.add1000CarryBoth(rng)
      const last = ex.hint.at(-1)
      expect(last.key).toBe('hint.written.hundredsCarry')
      expect(last.params.r).toBe(digit(ex.answer.value, 100))
    })
  })

  it('indiciul de scădere în scris dă cifra sutelor din rezultat', () => {
    forSeeds((rng) => {
      const ex = gen.sub1000BorrowBoth(rng)
      expect(ex.hint.at(-1).params.r).toBe(digit(ex.answer.value, 100))
    })
  })
})

describe('numărul necunoscut (capitolul 5)', () => {
  it('răspunsul pus în locul gol face egalitatea adevărată', () => {
    forSeeds((rng) => {
      const ex = gen.missing(rng)
      const [x, op, y, eq, z] = ex.body.tokens.map((v) => (v === null ? ex.answer.value : v))
      expect(eq).toBe('=')
      expect(op === '+' ? x + y : x - y).toBe(z)
      expect(ex.body.tokens.filter((v) => v === null)).toHaveLength(1)
      for (const n of [x, y, z]) {
        expect(n).toBeGreaterThanOrEqual(0)
        expect(n).toBeLessThanOrEqual(1000)
      }
    })
  })
})
