import { describe, expect, it } from 'vitest'
import { syncTestMode, TEST_KEY } from './testMode.js'

function memoryStorage() {
  const data = new Map()
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  }
}

describe('modul de test', () => {
  it('e oprit cu link-ul normal', () => {
    expect(syncTestMode('', memoryStorage())).toEqual({ on: false, handled: false })
  })

  it('#test îl pornește și browserul ține minte; #test-off îl oprește', () => {
    const storage = memoryStorage()
    expect(syncTestMode('#test', storage)).toEqual({ on: true, handled: true })
    expect(syncTestMode('', storage).on).toBe(true)
    expect(syncTestMode('#test-off', storage)).toEqual({ on: false, handled: true })
    expect(storage.getItem(TEST_KEY)).toBeNull()
  })

  it('alte adrese (ex. #spike) nu schimbă nimic', () => {
    const storage = memoryStorage()
    expect(syncTestMode('#spike', storage)).toEqual({ on: false, handled: false })
  })

  it('fără localStorage, modul rămâne oprit', () => {
    const broken = { getItem: () => { throw new Error('blocat') }, setItem: () => { throw new Error('blocat') } }
    expect(syncTestMode('#test', broken)).toEqual({ on: false, handled: false })
  })
})
