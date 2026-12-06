import { describe, expect, it } from 'vitest'
import { getSet } from '../catalog/catalog.js'
import { defaultProgress } from '../storage/progress.js'
import { diplomaData } from './diploma.js'

const withHouse = (house) => ({ ...defaultProgress(), sets: { 31153: house } })

describe('datele diplomei', () => {
  it('numele, exercițiile setului, procentul din prima, timpul și data terminării', () => {
    const progress = withHouse({ stats: { solved: 80, firstTry: 74, activeMs: 130 * 60000 }, completedAt: 1234 })
    expect(diplomaData(progress, '31153', {}, 9999)).toEqual({
      name: 'Sof',
      setId: '31153',
      exercises: getSet('31153').exercises,
      firstTryPercent: 93,
      pieces: null,
      minutes: 130,
      date: 1234,
    })
  })

  it('piesele apar după ce s-a încărcat modelul', () => {
    const progress = withHouse({ stats: { solved: 80, firstTry: 80, activeMs: 0 } })
    expect(diplomaData(progress, '31153', { 31153: { steps: 266, pieces: 652 } }).pieces).toBe(652)
  })

  it('o casă terminată înainte să salvăm data primește data de azi', () => {
    const progress = withHouse({ stats: { solved: 80, firstTry: 60, activeMs: 0 }, completed: 1 })
    expect(diplomaData(progress, '31153', {}, 5555).date).toBe(5555)
  })

  it('fără exerciții rezolvate, procentul e 0 (nu NaN)', () => {
    expect(diplomaData(defaultProgress(), '31153', {}, 1).firstTryPercent).toBe(0)
  })
})
