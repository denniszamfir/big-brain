import { describe, expect, it } from 'vitest'
import { placeOf } from './answerBoxes.js'

describe('ordinul căsuțelor', () => {
  it('ultima căsuță e a unităților, oricâte cifre are răspunsul', () => {
    expect([0, 1, 2].map((i) => placeOf(i, 3))).toEqual(['hundred', 'ten', 'unit'])
    expect([0, 1].map((i) => placeOf(i, 2))).toEqual(['ten', 'unit'])
    expect(placeOf(0, 1)).toBe('unit')
    expect(placeOf(0, 4)).toBe('thousand')
  })
})
