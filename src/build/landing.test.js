import { describe, expect, it } from 'vitest'
import { landingShift, STUD } from './landing.js'

// O figurină de 20 × 40 × 20, cu picioarele la înălțimea 100 (etajul).
const figure = { min: [0, 100, 0], max: [20, 140, 20] }
const box = (x0, y0, z0, x1, y1, z1) => ({ min: [x0, y0, z0], max: [x1, y1, z1] })

describe('landingShift', () => {
  it('etajul e construit sub ea → stă la locul ei', () => {
    const floor = box(-40, 92, -40, 60, 100 + STUD, 60) // placa etajului, cu știfturi
    expect(landingShift(figure, [floor], 0)).toBe(0)
  })

  it('doar parterul e construit → stă pe parter (picioarele pe placă)', () => {
    const groundFloor = box(-40, 20, -40, 60, 28 + STUD, 60)
    expect(landingShift(figure, [groundFloor], 0)).toBe(28 - 100)
  })

  it('nimic sub ea → pe sol', () => {
    expect(landingShift(figure, [], -5)).toBe(-105)
  })

  it('piesele de deasupra ei (acoperișul) nu contează', () => {
    const roof = box(-40, 180, -40, 60, 190, 60)
    expect(landingShift(figure, [roof], 0)).toBe(-100)
  })

  it('un perete de lângă ea (nu sub ea) nu e luat drept podea', () => {
    const wall = box(16, 0, -40, 24, 100, 60) // atinge doar marginea tălpii
    expect(landingShift(figure, [wall], 0)).toBe(-100)
  })

  it('alege cea mai înaltă piesă de sub ea', () => {
    const low = box(-40, 0, -40, 60, 8 + STUD, 60)
    const high = box(-40, 40, -40, 60, 48 + STUD, 60)
    expect(landingShift(figure, [low, high], 0)).toBe(48 - 100)
  })

  it('nu urcă niciodată peste locul ei', () => {
    const odd = box(-40, 0, -40, 60, 103, 60) // ușor peste picioare, dar sub o placă
    expect(landingShift(figure, [odd], 0)).toBe(0)
  })
})
