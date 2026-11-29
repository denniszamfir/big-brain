// Fiecare generator, pe 10.000 de seed-uri: răspunsul e recalculat independent și comparat.
import { describe, expect, it } from 'vitest'
import { createRng } from '../../rng.js'
import * as gen from './numbers.js'

const SEEDS = 10000
const forSeeds = (fn) => {
  for (let seed = 1; seed <= SEEDS; seed++) fn(createRng(seed), seed)
}
const choice = (ex) => ex.answer.options[ex.answer.correct]

describe('numere 0–100 (capitolul 1)', () => {
  it('formare: zeci și unități → număr între 10 și 99', () => {
    forSeeds((rng) => {
      const ex = gen.form100(rng)
      const { tens, units } = ex.body
      expect(ex.answer.value).toBe(tens * 10 + units)
      expect(ex.answer.value).toBeGreaterThanOrEqual(10)
      expect(ex.answer.value).toBeLessThanOrEqual(99)
    })
  })

  it('zeci/unități: cifra cerută', () => {
    forSeeds((rng) => {
      const ex = gen.digits100(rng)
      const n = ex.body.value
      const expected = ex.prompt.key === 'prompt.digitTens' ? Math.floor(n / 10) : n % 10
      expect(ex.answer.value).toBe(expected)
    })
  })

  it('comparare: semnul corect, iar semnele stau mereu în ordinea <, =, >', () => {
    forSeeds((rng) => {
      const ex = gen.compare100(rng)
      const { left, right } = ex.body
      expect(ex.answer.options).toEqual(['<', '=', '>'])
      expect(choice(ex)).toBe(left < right ? '<' : left > right ? '>' : '=')
      expect(left).toBeLessThanOrEqual(100)
      expect(right).toBeLessThanOrEqual(100)
    })
  })

  it('par/impar', () => {
    forSeeds((rng) => {
      const ex = gen.parity100(rng)
      expect(choice(ex)).toBe(ex.prompt.params.n % 2 === 0 ? 'even' : 'odd')
    })
  })

  it('rotunjire la zeci (de la 5 în sus)', () => {
    forSeeds((rng) => {
      const ex = gen.round100(rng)
      const n = ex.prompt.params.n
      expect(n % 10).not.toBe(0)
      expect(ex.answer.value).toBe(Math.round(n / 10) * 10)
    })
  })

  it('predecesor și succesor', () => {
    forSeeds((rng) => {
      const ex = gen.neighbors100(rng)
      const n = ex.prompt.params.n
      expect(ex.answer.value).toBe(ex.prompt.key === 'prompt.predecessor' ? n - 1 : n + 1)
      expect(ex.answer.value).toBeGreaterThanOrEqual(0)
      expect(ex.answer.value).toBeLessThanOrEqual(100)
    })
  })
})

describe('numere 100–1000 (capitolul 3)', () => {
  it('formare: sute, zeci și unități → număr între 100 și 999', () => {
    forSeeds((rng) => {
      const ex = gen.form1000(rng)
      const { hundreds, tens, units } = ex.body
      expect(ex.answer.value).toBe(hundreds * 100 + tens * 10 + units)
      expect(ex.answer.value).toBeGreaterThanOrEqual(100)
      expect(ex.answer.value).toBeLessThanOrEqual(999)
    })
  })

  it('sute/zeci/unități: cifra cerută', () => {
    forSeeds((rng) => {
      const ex = gen.digits1000(rng)
      const s = String(ex.body.value)
      const index = { 'prompt.digitHundreds': 0, 'prompt.digitTens': 1, 'prompt.digitUnits': 2 }[ex.prompt.key]
      expect(ex.answer.value).toBe(Number(s[index]))
    })
  })

  it('comparare', () => {
    forSeeds((rng) => {
      const ex = gen.compare1000(rng)
      const { left, right } = ex.body
      expect(choice(ex)).toBe(left < right ? '<' : left > right ? '>' : '=')
      for (const n of [left, right]) {
        expect(n).toBeGreaterThanOrEqual(100)
        expect(n).toBeLessThanOrEqual(999)
      }
    })
  })

  it('ordonare: varianta corectă e sortată, celelalte nu, și sunt 4 variante distincte', () => {
    forSeeds((rng) => {
      const ex = gen.order1000(rng)
      const asc = ex.prompt.key === 'prompt.orderAsc'
      const isSorted = (list) => list.every((v, i) => i === 0 || (asc ? list[i - 1] < v : list[i - 1] > v))
      expect(ex.answer.options).toHaveLength(4)
      ex.answer.options.forEach((option, i) => expect(isSorted(option)).toBe(i === ex.answer.correct))
      expect(new Set(ex.answer.options.map((o) => o.join(','))).size).toBe(4)
    })
  })

  it('par/impar', () => {
    forSeeds((rng) => {
      const ex = gen.parity1000(rng)
      expect(choice(ex)).toBe(ex.prompt.params.n % 2 === 0 ? 'even' : 'odd')
    })
  })

  it('rotunjire la zeci și la sute', () => {
    forSeeds((rng) => {
      const tens = gen.roundTens1000(rng)
      expect(tens.answer.value).toBe(Math.round(tens.prompt.params.n / 10) * 10)
      const hundreds = gen.roundHundreds1000(rng)
      const n = hundreds.prompt.params.n
      expect(n % 100).not.toBe(0)
      expect(hundreds.answer.value).toBe(Math.round(n / 100) * 100)
      expect(hundreds.answer.value).toBeLessThanOrEqual(1000)
    })
  })
})
