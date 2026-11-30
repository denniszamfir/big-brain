import { describe, expect, it } from 'vitest'
import { labelPlacement, radarPoint, ringPoints } from './radarGeometry.js'

const box = { cx: 100, cy: 100, r: 50 }

describe('geometria radarului', () => {
  it('prima axă e sus, iar 0 e în centru', () => {
    expect(radarPoint(0, 5, 1, box)).toEqual({ x: 100, y: 50 })
    expect(radarPoint(3, 5, 0, box)).toEqual({ x: 100, y: 100 })
  })

  it('axele merg în sensul acelor de ceasornic și sunt simetrice', () => {
    const second = radarPoint(1, 5, 1, box)
    const last = radarPoint(4, 5, 1, box)
    expect(second.x).toBeGreaterThan(100)
    expect(last.x).toBeLessThan(100)
    expect(second.y).toBe(last.y)
    expect(second.x - 100).toBeCloseTo(100 - last.x, 5)
  })

  it('50% e la jumătatea razei', () => {
    expect(radarPoint(0, 5, 0.5, box)).toEqual({ x: 100, y: 75 })
    expect(ringPoints(4, 1, box)).toBe('100,50 150,100 100,150 50,100')
  })

  it('etichetele: sus la mijloc, în dreapta aliniate la stânga, în stânga aliniate la dreapta', () => {
    expect(labelPlacement(0, 5, box, 20)).toMatchObject({ x: 100, y: 30, anchor: 'middle' })
    expect(labelPlacement(1, 5, box, 20).anchor).toBe('start')
    expect(labelPlacement(4, 5, box, 20).anchor).toBe('end')
  })
})
