import { describe, expect, it } from 'vitest'
import { dialPoint, handAngles } from './clockGeometry.js'

describe('geometria ceasului', () => {
  it('acul mic merge și între ore, acul mare arată minutele', () => {
    expect(handAngles({ h: 3, m: 0 })).toEqual({ hour: 90, minute: 0 })
    expect(handAngles({ h: 3, m: 30 })).toEqual({ hour: 105, minute: 180 })
    expect(handAngles({ h: 12, m: 45 })).toEqual({ hour: 22.5, minute: 270 })
    expect(handAngles({ h: 9, m: 15 })).toEqual({ hour: 277.5, minute: 90 })
  })

  it('punctele de pe cadran: 12 sus, 3 la dreapta, 6 jos, 9 la stânga', () => {
    const center = { cx: 100, cy: 100 }
    expect(dialPoint(0, 50, center)).toEqual({ x: 100, y: 50 })
    expect(dialPoint(90, 50, center)).toEqual({ x: 150, y: 100 })
    expect(dialPoint(180, 50, center)).toEqual({ x: 100, y: 150 })
    expect(dialPoint(270, 50, center)).toEqual({ x: 50, y: 100 })
  })
})
