import { describe, expect, it } from 'vitest'
import { createRng } from '../../rng.js'
import {
  divMissing,
  divProblem,
  divTable,
  divTimesLess,
  mulMissing,
  mulProblem,
  mulTable,
  mulTimesMore,
  timesHint,
} from './mulDiv.js'

const SEEDS = 10000

// Recalculare independentă a înmulțirii, prin adunare repetată.
const times = (a, b) => Array.from({ length: a }, () => b).reduce((sum, x) => sum + x, 0)

describe('înmulțirea', () => {
  it('tabla: factori 0–10, rezultatul corect, cel mult 100', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const ex = mulTable(createRng(seed))
      const [a, op, b, eq, slot] = ex.body.tokens
      expect([op, eq, slot]).toEqual(['*', '=', null])
      expect(a).toBeGreaterThanOrEqual(0)
      expect(b).toBeLessThanOrEqual(10)
      expect(ex.answer.value).toBe(times(a, b))
      expect(ex.answer.value).toBeLessThanOrEqual(100)
    }
  })

  it('tabla: 0 și 1 apar rar (cam 10% din factori)', () => {
    let small = 0
    for (let seed = 1; seed <= SEEDS; seed++) {
      const [a, , b] = mulTable(createRng(seed)).body.tokens
      small += (a <= 1) + (b <= 1)
    }
    expect(small / (2 * SEEDS)).toBeLessThan(0.15)
  })

  it('indiciile: regula lui 0 și 1, adunare repetată până la 5, despărțit peste 5', () => {
    expect(timesHint(0, 7)[0].key).toBe('hint.mul.zero')
    expect(timesHint(1, 7)[0].key).toBe('hint.mul.one')
    expect(timesHint(3, 4)[0]).toEqual({ key: 'hint.mul.repeat', params: { a: 3, b: 4, sum: '4 + 4 + 4' } })
    expect(timesHint(7, 8)[0]).toEqual({ key: 'hint.mul.split', params: { a: 7, b: 8, rest: 2, five: 40, more: 16 } })
  })

  it('factorul necunoscut: un singur răspuns posibil, fără 0', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const ex = mulMissing(createRng(seed))
      const [a, , b, , product] = ex.body.tokens
      const known = a ?? b
      expect(known).toBeGreaterThanOrEqual(1)
      expect(ex.answer.value).toBeGreaterThanOrEqual(1)
      expect(times(ex.answer.value, known)).toBe(product)
      // Niciun alt număr de la 0 la 100 nu se potrivește.
      const fits = Array.from({ length: 101 }, (_, n) => n).filter((n) => n * known === product)
      expect(fits).toEqual([ex.answer.value])
    }
  })

  it('problemele: a grupe de câte b, cel puțin 2 și 2', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const ex = mulProblem(createRng(seed))
      const { a, b } = ex.body.params
      expect(a).toBeGreaterThanOrEqual(2)
      expect(b).toBeGreaterThanOrEqual(2)
      expect(ex.answer.value).toBe(times(a, b))
    }
  })

  it('„de n ori mai multe”: de 2–5 ori, rezultatul cel mult 100', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const ex = mulTimesMore(createRng(seed))
      const { a, k, name, name2 } = ex.body.params
      expect(k).toBeGreaterThanOrEqual(2)
      expect(k).toBeLessThanOrEqual(5)
      expect(name).not.toBe(name2)
      expect(ex.answer.value).toBe(times(k, a))
      expect(ex.answer.value).toBeLessThanOrEqual(100)
    }
  })
})

// Recalculare independentă a împărțirii exacte, prin scădere repetată; null dacă nu iese exact.
function divide(p, b) {
  if (b === 0) return null
  let count = 0
  let left = p
  while (left >= b) {
    left -= b
    count += 1
  }
  return left === 0 ? count : null
}

describe('împărțirea', () => {
  it('tabla: împărțitor 1–10 (niciodată 0), împărțire exactă, deîmpărțit cel mult 100', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const ex = divTable(createRng(seed))
      const [p, op, b, eq, slot] = ex.body.tokens
      expect([op, eq, slot]).toEqual(['/', '=', null])
      expect(b).toBeGreaterThanOrEqual(1)
      expect(b).toBeLessThanOrEqual(10)
      expect(p).toBeLessThanOrEqual(100)
      expect(ex.answer.value).toBe(divide(p, b))
    }
  })

  it('numărul necunoscut: deîmpărțitul sau împărțitorul, un singur răspuns', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const ex = divMissing(createRng(seed))
      const [p, , b, , q] = ex.body.tokens
      if (p === null) {
        expect(ex.answer.value).toBe(times(q, b))
      } else {
        expect(b).toBeNull()
        expect(divide(p, ex.answer.value)).toBe(q)
        // Un singur împărțitor de la 1 la 100 dă câtul ăsta.
        const fits = Array.from({ length: 100 }, (_, n) => n + 1).filter((n) => divide(p, n) === q)
        expect(fits).toEqual([ex.answer.value])
      }
    }
  })

  it('problemele cu împărțirea în părți egale și „de n ori mai puține”: împărțiri exacte', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const share = divProblem(createRng(seed))
      expect(share.answer.value).toBe(divide(share.body.params.p, share.body.params.k))
      const less = divTimesLess(createRng(seed))
      const { a, k, name, name2 } = less.body.params
      expect(name).not.toBe(name2)
      expect(a).toBeLessThanOrEqual(100)
      expect(less.answer.value).toBe(divide(a, k))
    }
  })
})
