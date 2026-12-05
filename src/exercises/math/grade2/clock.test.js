import { describe, expect, it } from 'vitest'
import { createRng } from '../../rng.js'
import { addMinutes, clockLater, clockRead, timeText } from './clock.js'

const SEEDS = 10000
const TIME = /^(1[0-2]|[1-9]):(00|15|30|45)$/

// Recalculare independentă: minutele de la 12:00, apoi înapoi pe cadran (0 → 12).
function expectedTime(h, m, plus = 0) {
  const total = ((h % 12) * 60 + m + plus) % (12 * 60)
  const hour = Math.floor(total / 60) || 12
  return `${hour}:${String(total % 60).padStart(2, '0')}`
}

describe('ceasul', () => {
  it('timeText și addMinutes: 12 → 1, înapoi peste 12', () => {
    expect(timeText({ h: 3, m: 5 })).toBe('3:05')
    expect(addMinutes({ h: 12, m: 30 }, 60)).toEqual({ h: 1, m: 30 })
    expect(addMinutes({ h: 11, m: 45 }, 15)).toEqual({ h: 12, m: 0 })
    expect(addMinutes({ h: 1, m: 15 }, -30)).toEqual({ h: 12, m: 45 })
  })

  it('citirea ceasului: 4 variante de forma „3:15”, cea corectă e ora de pe cadran', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const ex = clockRead(createRng(seed))
      const { h, m } = ex.body
      expect([0, 15, 30, 45]).toContain(m)
      expect(ex.answer.options).toHaveLength(4)
      for (const option of ex.answer.options) expect(option).toMatch(TIME)
      expect(ex.answer.options[ex.answer.correct]).toBe(expectedTime(h, m))
    }
  })

  it('„peste…”: ora de la final, cu 4 variante diferite', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const ex = clockLater(createRng(seed))
      const { h, m } = ex.body
      const { minutes, time } = ex.prompt.params
      expect([15, 30, 60, 120]).toContain(minutes)
      expect(time).toBe(expectedTime(h, m))
      expect(ex.answer.options).toHaveLength(4)
      expect(ex.answer.options[ex.answer.correct]).toBe(expectedTime(h, m, minutes))
    }
  })

  it('indiciul spune că după 12 vine 1 doar când ora trece de 12', () => {
    for (let seed = 1; seed <= 2000; seed++) {
      const ex = clockLater(createRng(seed))
      const endHour = Number(ex.answer.options[ex.answer.correct].split(':')[0])
      const wraps = endHour < ex.body.h
      expect(ex.hint.some((step) => step.key === 'hint.clock.afterTwelve')).toBe(wraps)
    }
  })
})
