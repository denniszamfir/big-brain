import { describe, expect, it } from 'vitest'
import { createRng } from './rng.js'

describe('createRng', () => {
  it('dă aceeași secvență pentru același seed', () => {
    const a = createRng(42)
    const b = createRng(42)
    for (let i = 0; i < 100; i++) expect(a.next()).toBe(b.next())
  })

  it('acceptă seed text și îl tratează la fel de fiecare dată', () => {
    expect(createRng('seria-1').int(0, 1000)).toBe(createRng('seria-1').int(0, 1000))
    expect(createRng('seria-1').next()).not.toBe(createRng('seria-2').next())
  })

  it('int rămâne în interval și atinge ambele capete', () => {
    const rng = createRng(7)
    const seen = new Set()
    for (let i = 0; i < 5000; i++) {
      const n = rng.int(3, 9)
      expect(n).toBeGreaterThanOrEqual(3)
      expect(n).toBeLessThanOrEqual(9)
      expect(Number.isInteger(n)).toBe(true)
      seen.add(n)
    }
    expect([...seen].sort((x, y) => x - y)).toEqual([3, 4, 5, 6, 7, 8, 9])
  })

  it('int e aproximativ uniform', () => {
    const rng = createRng(123)
    const counts = Array(10).fill(0)
    const n = 100000
    for (let i = 0; i < n; i++) counts[rng.int(0, 9)]++
    for (const c of counts) expect(Math.abs(c - n / 10)).toBeLessThan(n / 100)
  })

  it('shuffle păstrează elementele și nu modifică lista originală', () => {
    const rng = createRng(5)
    const original = [1, 2, 3, 4, 5, 6]
    const shuffled = rng.shuffle(original)
    expect(original).toEqual([1, 2, 3, 4, 5, 6])
    expect([...shuffled].sort()).toEqual(original)
  })

  it('pick alege doar din listă', () => {
    const rng = createRng(9)
    for (let i = 0; i < 200; i++) expect(['a', 'b', 'c']).toContain(rng.pick(['a', 'b', 'c']))
  })
})
