import { describe, expect, it } from 'vitest'
import { MEASURE_ITEM_IDS } from '../../../i18n/shared.js'
import { createRng } from '../../rng.js'
import { ITEM_UNITS, measureCompute, measureConvert, measureUnit, UNITS } from './measures.js'

const SEEDS = 10000

describe('măsurători', () => {
  it('fiecare lucru are o unitate dintre cele 4', () => {
    expect(Object.keys(ITEM_UNITS)).toEqual(MEASURE_ITEM_IDS)
    for (const unit of Object.values(ITEM_UNITS)) expect(UNITS).toContain(unit)
  })

  it('unitatea potrivită: variantele cm, m, l, kg, mereu în ordinea asta', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const ex = measureUnit(createRng(seed))
      expect(ex.answer.options).toEqual(['cm', 'm', 'l', 'kg'])
      expect(ex.answer.options[ex.answer.correct]).toBe(ITEM_UNITS[ex.prompt.params.item])
    }
  })

  it('calcule cu unități: aceeași unitate peste tot, rezultatul între 0 și 100', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const ex = measureCompute(createRng(seed))
      const [a, unit, op, b, unit2, eq, slot, unit3] = ex.body.tokens
      expect(UNITS).toContain(unit)
      expect([unit2, unit3]).toEqual([unit, unit])
      expect([eq, slot]).toEqual(['=', null])
      const value = op === '+' ? a + b : a - b
      expect(['+', '-']).toContain(op)
      expect(ex.answer.value).toBe(value)
      expect(value).toBeGreaterThan(0)
      expect(value).toBeLessThanOrEqual(100)
    }
  })

  it('metri în centimetri și invers: 1 m = 100 cm', () => {
    const seen = new Set()
    for (let seed = 1; seed <= SEEDS; seed++) {
      const ex = measureConvert(createRng(seed))
      const [given, from, eq, slot, to] = ex.body.tokens
      expect([eq, slot]).toEqual(['=', null])
      if (from === 'm') {
        expect(to).toBe('cm')
        expect(ex.answer.value).toBe(given * 100)
      } else {
        expect([from, to]).toEqual(['cm', 'm'])
        expect(given % 100).toBe(0)
        expect(ex.answer.value).toBe(given / 100)
      }
      seen.add(ex.id)
    }
    expect(seen.size).toBe(18) // 1–9 m, în ambele sensuri
  })
})
