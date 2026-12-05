import { describe, expect, it } from 'vitest'
import { createRng } from '../../rng.js'
import { calendarDays, calendarMonths, calendarUnits } from './calendar.js'

const SEEDS = 10000

describe('calendarul', () => {
  it('zilele: după, înainte, peste 2–3 zile; 4 zile diferite ca variante', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const ex = calendarDays(createRng(seed))
      const { d, n } = ex.prompt.params
      const kind = ex.prompt.key.split('.').pop()
      // Recalculare independentă: numărăm zilele una câte una, de la luni = 0.
      let expected = d
      const steps = kind === 'after' ? 1 : kind === 'before' ? 6 : n
      for (let i = 0; i < steps; i++) expected = expected === 6 ? 0 : expected + 1
      expect(ex.answer.options).toHaveLength(4)
      for (const option of ex.answer.options) expect(option.key).toBe('calendar.day')
      expect(ex.answer.options[ex.answer.correct].params.d).toBe(expected)
      // Ziua din întrebare nu e printre variante.
      expect(ex.answer.options.map((o) => o.params.d)).not.toContain(d)
    }
  })

  it('lunile: după și înainte, cu decembrie → ianuarie', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const ex = calendarMonths(createRng(seed))
      const { m } = ex.prompt.params
      const expected = ex.prompt.key.endsWith('after') ? (m === 11 ? 0 : m + 1) : m === 0 ? 11 : m - 1
      expect(ex.answer.options).toHaveLength(4)
      expect(ex.answer.options[ex.answer.correct].params.m).toBe(expected)
      expect(ex.answer.options.map((o) => o.params.m)).not.toContain(m)
    }
  })

  it('unitățile de timp: răspunsul corect pentru fiecare întrebare', () => {
    const facts = { daysInWeek: 7, monthsInYear: 12, hoursInDay: 24, minutesInHour: 60 }
    const seen = new Set()
    for (let seed = 1; seed <= SEEDS; seed++) {
      const ex = calendarUnits(createRng(seed))
      const fact = ex.prompt.key.replace('prompt.', '')
      const { n } = ex.prompt.params
      const expected =
        facts[fact] ?? { daysInWeeks: 7 * n, monthsInYears: 12 * n, weekAndDays: 7 + n }[fact]
      expect(ex.answer.value, ex.id).toBe(expected)
      seen.add(ex.id)
    }
    // 4 fapte + 3 (2–4 săptămâni) + 2 (2–3 ani) + 6 (o săptămână și 1–6 zile)
    expect(seen.size).toBe(15)
  })
})
