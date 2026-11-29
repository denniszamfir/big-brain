import { describe, expect, it } from 'vitest'
import { comboFrequency, setSoundEnabled, sounds } from './sounds.js'

describe('sunetele', () => {
  it('nota de combo urcă și se oprește la o octavă', () => {
    expect(comboFrequency(0)).toBeCloseTo(523.25)
    expect(comboFrequency(5)).toBeGreaterThan(comboFrequency(4))
    expect(comboFrequency(12)).toBeCloseTo(1046.5)
    expect(comboFrequency(40)).toBe(comboFrequency(12))
  })

  it('fără Web Audio (ex. în teste) sau cu sunetul oprit, nu se blochează nimic', () => {
    setSoundEnabled(true)
    expect(() => sounds.correct()).not.toThrow()
    setSoundEnabled(false)
    expect(() => sounds.build(5)).not.toThrow()
    setSoundEnabled(true)
  })
})
