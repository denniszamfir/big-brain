import { describe, expect, it } from 'vitest'
import { regularSteps, stepLimit, stepsForSolved } from './steps.js'

describe('regularSteps', () => {
  it('păstrează doar pașii pieselor obișnuite, sortați și fără duplicate', () => {
    const parts = [
      { step: 5, inSurprise: false },
      { step: 2, inSurprise: false },
      { step: 5, inSurprise: false },
      { step: 9, inSurprise: true },
      { step: 7, inSurprise: false },
    ]
    expect(regularSteps(parts)).toEqual([2, 5, 7])
  })
})

describe('stepsForSolved', () => {
  it('0 exerciții → 0 pași, 80 → toți pașii', () => {
    expect(stepsForSolved(0, 250)).toBe(0)
    expect(stepsForSolved(80, 250)).toBe(250)
    expect(stepsForSolved(95, 250)).toBe(250)
  })

  it('crește la fiecare exercițiu și nu sare înapoi', () => {
    let previous = 0
    for (let k = 1; k <= 80; k++) {
      const now = stepsForSolved(k, 250)
      expect(now).toBeGreaterThan(previous)
      previous = now
    }
  })

  it('fiecare exercițiu dă cam același număr de pași (3 sau 4 pentru 250)', () => {
    for (let k = 1; k <= 80; k++) {
      const gained = stepsForSolved(k, 250) - stepsForSolved(k - 1, 250)
      expect([3, 4]).toContain(gained)
    }
  })
})

describe('stepLimit', () => {
  it('întoarce pasul din model până la care se văd piesele', () => {
    const regular = [2, 5, 7]
    expect(stepLimit(regular, 0)).toBe(-1)
    expect(stepLimit(regular, 1)).toBe(2)
    expect(stepLimit(regular, 3)).toBe(7)
    expect(stepLimit(regular, 10)).toBe(7)
  })
})
