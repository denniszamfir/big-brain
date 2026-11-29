import { describe, expect, it } from 'vitest'
import { brickNote, comboFrequency, setSoundEnabled, sounds } from './sounds.js'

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

  it('sclipiciul, fanfara și sărbătoarea cântă note cu sunetul pornit și tac cu el oprit', () => {
    let notes = 0
    const fakeContext = class {
      currentTime = 0
      state = 'running'
      destination = {}
      createOscillator() {
        notes++
        return { frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: (n) => n, start() {}, stop() {} }
      }
      createGain() {
        return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: (n) => n }
      }
    }
    globalThis.AudioContext = fakeContext
    try {
      setSoundEnabled(true)
      sounds.sparkle()
      sounds.fanfare()
      expect(notes).toBe(5 + 6)
      sounds.celebrate()
      expect(notes).toBe(2 * (5 + 6))
      const before = notes
      setSoundEnabled(false)
      sounds.sparkle()
      sounds.fanfare()
      sounds.celebrate()
      expect(notes).toBe(before)
    } finally {
      delete globalThis.AudioContext
      setSoundEnabled(true)
    }
  })
})

describe('click-ul de cărămidă', () => {
  it('notele urcă de la o piesă la alta, pe scara pentatonică', () => {
    for (let i = 1; i < 6; i++) expect(brickNote(i)).toBeGreaterThan(brickNote(i - 1))
    expect(brickNote(5)).toBeCloseTo(brickNote(0) * 2) // o octavă mai sus
  })

  it('e fin: cel mult 6 click-uri, iar notele au volum mic', () => {
    const notes = []
    const param = (sink) => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime: (v) => sink?.push(v) })
    globalThis.AudioContext = class {
      currentTime = 0
      sampleRate = 8000
      state = 'running'
      destination = {}
      createOscillator() {
        return { frequency: param(), connect: (n) => n, start() {}, stop() {} }
      }
      createGain() {
        return { gain: param(notes), connect: (n) => n }
      }
      createBuffer(_, length) {
        return { getChannelData: () => new Float32Array(length) }
      }
      createBufferSource() {
        return { connect: (n) => n, start() {} }
      }
      createBiquadFilter() {
        return { frequency: {}, Q: {}, connect: (n) => n }
      }
    }
    try {
      setSoundEnabled(true)
      sounds.build(40)
      const peaks = notes.filter((v) => v > 0.001) // vârful fiecărei note (fără stingere)
      expect(peaks.length).toBe(6)
      expect(Math.max(...peaks)).toBeLessThanOrEqual(0.08)
    } finally {
      delete globalThis.AudioContext
    }
  })
})
