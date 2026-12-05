import { describe, expect, it } from 'vitest'
import { createRng } from '../../rng.js'
import { BILLS, COINS, moneyBani, moneyChange, moneyLei, PAY_BILLS } from './money.js'

const SEEDS = 10000

describe('banii', () => {
  it.each([
    ['lei (bancnote)', moneyLei, 'bill', BILLS],
    ['bani (monede)', moneyBani, 'coin', COINS],
  ])('%s: 2–5 bucăți, totalul cel mult 100 și egal cu suma lor', (_, generator, type, values) => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const ex = generator(createRng(seed))
      const { items } = ex.body
      expect(items.length).toBeGreaterThanOrEqual(2)
      expect(items.length).toBeLessThanOrEqual(5)
      let total = 0
      for (const item of items) {
        expect(item.type).toBe(type)
        expect(values).toContain(item.value)
        total += item.value
      }
      expect(total).toBeLessThanOrEqual(100)
      expect(ex.answer.value).toBe(total)
      // De la cea mai mare la cea mai mică, ca pe masă.
      expect(items.map((i) => i.value)).toEqual([...items.map((i) => i.value)].sort((a, b) => b - a))
    }
  })

  it('restul: bancnota dată minus prețul, mereu ceva rest', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const ex = moneyChange(createRng(seed))
      const { paid, price } = ex.body.caption.params
      expect(PAY_BILLS).toContain(paid)
      expect(ex.body.items).toEqual([{ type: 'bill', value: paid }])
      expect(price).toBeGreaterThanOrEqual(paid / 5)
      expect(price).toBeLessThan(paid)
      expect(ex.answer.value).toBe(paid - price)
      expect(ex.answer.value).toBeGreaterThan(0)
    }
  })
})
