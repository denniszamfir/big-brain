import { describe, expect, it } from 'vitest'
import { dayKey, HISTORY_DAYS, lastDays, niceMax, recordDay } from './history.js'

// Un moment în ora locală (luna de la 1), ca testele să nu depindă de fusul orar.
const local = (y, m, d, h = 10, min = 0) => new Date(y, m - 1, d, h, min).getTime()

describe('istoricul pe zile', () => {
  it('dayKey: ziua din calendarul local, cu zerouri în față', () => {
    expect(dayKey(local(2026, 12, 5))).toBe('2026-12-05')
    expect(dayKey(local(2026, 3, 9, 0, 1))).toBe('2026-03-09')
    expect(dayKey(local(2026, 3, 9, 23, 59))).toBe('2026-03-09')
  })

  it('recordDay adună la ziua potrivită, fără să schimbe obiectul primit', () => {
    const before = {}
    let days = recordDay(before, local(2026, 12, 5), { solved: 1, firstTry: 1 })
    days = recordDay(days, local(2026, 12, 5, 18), { solved: 1, firstTry: 0 })
    days = recordDay(days, local(2026, 12, 5, 18), { activeMs: 4000 })
    days = recordDay(days, local(2026, 12, 6), { solved: 1, firstTry: 1, activeMs: 1000 })
    expect(before).toEqual({})
    expect(days).toEqual({
      '2026-12-05': { solved: 2, firstTry: 1, activeMs: 4000 },
      '2026-12-06': { solved: 1, firstTry: 1, activeMs: 1000 },
    })
  })

  it('recordDay ignoră acțiunile fără moment sau fără nimic de adăugat', () => {
    const days = { '2026-12-05': { solved: 1, firstTry: 1, activeMs: 0 } }
    expect(recordDay(days, undefined, { solved: 1 })).toBe(days)
    expect(recordDay(days, null, { solved: 1 })).toBe(days)
    expect(recordDay(days, local(2026, 12, 5), {})).toBe(days)
  })

  it('lastDays: 14 zile din calendar până azi, cea mai veche prima, cu goluri', () => {
    const days = {
      '2026-12-05': { solved: 8, firstTry: 6, activeMs: 60000 },
      '2026-11-30': { solved: 3, firstTry: 3, activeMs: 9000 },
      '2026-11-01': { solved: 50, firstTry: 50, activeMs: 1 }, // prea veche: nu apare
    }
    const list = lastDays(days, local(2026, 12, 5, 21))
    expect(list).toHaveLength(HISTORY_DAYS)
    expect(list[0].day).toBe('2026-11-22')
    expect(list.at(-1)).toMatchObject({ day: '2026-12-05', solved: 8, firstTry: 6, percent: 75, today: true })
    expect(list.find((d) => d.day === '2026-11-30')).toMatchObject({ solved: 3, percent: null, today: false })
    expect(list.find((d) => d.day === '2026-12-01')).toMatchObject({ solved: 0, firstTry: 0, activeMs: 0, percent: null })
    expect(list.filter((d) => d.today)).toHaveLength(1)
    // Fiecare zi are momentul ei, în ordine, fără zile sărite sau dublate.
    expect(new Set(list.map((d) => d.day)).size).toBe(HISTORY_DAYS)
    expect(list.every((d, i) => i === 0 || d.at > list[i - 1].at)).toBe(true)
    expect(list.every((d) => dayKey(d.at) === d.day)).toBe(true)
  })

  it('lastDays trece corect peste lună, an și schimbarea orei', () => {
    expect(lastDays({}, local(2027, 1, 3), 5).map((d) => d.day)).toEqual([
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ])
    expect(lastDays({}, local(2026, 3, 30), 3).map((d) => d.day)).toEqual(['2026-03-28', '2026-03-29', '2026-03-30'])
    expect(lastDays({}, local(2026, 10, 26), 3).map((d) => d.day)).toEqual(['2026-10-24', '2026-10-25', '2026-10-26'])
  })

  it('procentul pe zi apare de la 5 exerciții, ca la scoruri', () => {
    const at = local(2026, 12, 5)
    expect(lastDays({ '2026-12-05': { solved: 4, firstTry: 4 } }, at, 1)[0].percent).toBeNull()
    expect(lastDays({ '2026-12-05': { solved: 5, firstTry: 4 } }, at, 1)[0].percent).toBe(80)
    expect(lastDays({ '2026-12-05': { solved: 6, firstTry: 0 } }, at, 1)[0].percent).toBe(0)
  })

  it('niceMax: un capăt rotund al axei, cu jumătatea tot rotundă', () => {
    expect(niceMax(0)).toBe(4)
    expect(niceMax(3)).toBe(4)
    expect(niceMax(7)).toBe(10)
    expect(niceMax(20)).toBe(20)
    expect(niceMax(23)).toBe(30)
    expect(niceMax(41)).toBe(60)
    expect(niceMax(100)).toBe(100)
    expect(niceMax(130)).toBe(200)
  })
})
