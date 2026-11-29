import { describe, expect, it } from 'vitest'
import { t } from '../../../i18n/index.js'
import { createRng } from '../../rng.js'
import { PROBLEM_KINDS, problemOneOp } from './problems.js'

const ADDITION = new Set(['gain', 'twoShelves', 'more'])

describe('probleme cu o operație', () => {
  it('răspunsul corespunde tipului de problemă, în intervalul 0–1000', () => {
    for (let seed = 1; seed <= 10000; seed++) {
      const ex = problemOneOp(createRng(seed))
      const kind = ex.body.key.replace('problem.', '')
      const { a, b, name, name2 } = ex.body.params
      expect(ex.answer.value).toBe(ADDITION.has(kind) ? a + b : a - b)
      expect(ex.answer.value).toBeGreaterThan(0)
      expect(ex.answer.value).toBeLessThanOrEqual(999)
      expect(name).not.toBe(name2)
    }
  })

  it('textul se generează pentru toate tipurile, fără parametri lipsă', () => {
    const seen = new Set()
    for (let seed = 1; seed <= 2000; seed++) {
      const ex = problemOneOp(createRng(seed))
      const text = t(ex.body.key, ex.body.params)
      expect(text).not.toMatch(/undefined|\{|\}/)
      expect(text.endsWith('?')).toBe(true)
      seen.add(ex.body.key)
    }
    expect(seen.size).toBe(PROBLEM_KINDS.length)
  })

  it('exemplu concret, cu regula lui „de”', () => {
    expect(t('problem.giveAway', { name: 'Sof', a: 120, b: 15, noun: 'sticker' })).toBe(
      'Sof are 120 de abțibilduri și dă 15 abțibilduri unui prieten. Câte abțibilduri i-au rămas?',
    )
  })
})
