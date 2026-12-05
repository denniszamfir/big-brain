import { describe, expect, it } from 'vitest'
import { BAR_MAX, barPath, column, lineSegments, valueY } from './dailyChartGeometry.js'

describe('geometria graficului pe zile', () => {
  it('coloanele împart lățimea egal, iar bara nu trece de 24px', () => {
    const box = { left: 40, right: 740 }
    expect(column(0, 14, box)).toEqual({ x: 65, slot: 50, bar: BAR_MAX })
    expect(column(13, 14, box).x).toBe(715)
    expect(column(0, 14, { left: 0, right: 140 }).bar).toBeCloseTo(6)
  })

  it('valueY: 0 jos, max sus, valorile din afară se opresc la margini', () => {
    const panel = { top: 20, bottom: 120 }
    expect(valueY(0, 10, panel)).toBe(120)
    expect(valueY(10, 10, panel)).toBe(20)
    expect(valueY(5, 10, panel)).toBe(70)
    expect(valueY(15, 10, panel)).toBe(20)
    expect(valueY(-3, 10, panel)).toBe(120)
    expect(valueY(3, 0, panel)).toBe(120)
  })

  it('barPath: colțuri rotunjite doar sus; nimic pentru o bară de înălțime 0', () => {
    expect(barPath(50, 20, 40, 100)).toBe('M40,100 V44 Q40,40 44,40 H56 Q60,40 60,44 V100 Z')
    expect(barPath(50, 20, 98, 100)).toBe('M40,100 V100 Q40,98 42,98 H58 Q60,98 60,100 V100 Z')
    expect(barPath(50, 20, 100, 100)).toBe('')
  })

  it('linia unește doar zilele alăturate care au valoare', () => {
    const a = { x: 1, y: 1 }
    const b = { x: 2, y: 2 }
    const c = { x: 4, y: 4 }
    const d = { x: 5, y: 5 }
    expect(lineSegments([a, b, null, c, d])).toEqual([
      [a, b],
      [c, d],
    ])
    expect(lineSegments([a, null, c])).toEqual([])
    expect(lineSegments([])).toEqual([])
  })
})
