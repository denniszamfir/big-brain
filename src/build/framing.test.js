import { describe, expect, it } from 'vitest'
import { cameraDistance, DISTANCE_PER_RADIUS, frameFor, MIN_SHARE } from './framing.js'

describe('cameraDistance', () => {
  it('pe o scenă lată sau pătrată, distanța obișnuită', () => {
    expect(cameraDistance(100, 1)).toBe(100 * DISTANCE_PER_RADIUS)
    expect(cameraDistance(100, 1.6)).toBe(100 * DISTANCE_PER_RADIUS)
  })

  it('pe o scenă îngustă, camera stă mai departe (cât să încapă pe lățime)', () => {
    expect(cameraDistance(100, 0.5)).toBe(200 * DISTANCE_PER_RADIUS)
  })
})

// Casa completă: 400 × 300 × 0 → diagonala 500, raza 250.
const full = { min: [0, 0, 0], max: [400, 300, 0] }

describe('frameFor', () => {
  it('cu piese multe: centrul și raza pieselor vizibile', () => {
    const visible = { min: [0, 0, 0], max: [400, 150, 0] }
    const frame = frameFor(visible, full)
    expect(frame.center).toEqual([200, 75, 0])
    expect(frame.radius).toBeCloseTo(Math.hypot(400, 150) / 2)
  })

  it('cu puține piese: raza minimă, ca primele piese să nu fie uriașe', () => {
    const visible = { min: [10, 0, 10], max: [20, 5, 20] }
    const frame = frameFor(visible, full)
    expect(frame.center).toEqual([15, 2.5, 15])
    expect(frame.radius).toBe(250 * MIN_SHARE)
  })

  it('fără piese: privește spre centrul terenului, cu raza minimă', () => {
    const frame = frameFor(null, full)
    expect(frame.center[0]).toBe(200)
    expect(frame.center[2]).toBe(0)
    expect(frame.radius).toBe(250 * MIN_SHARE)
  })

  it('casa completă se încadrează la fel ca înainte (toată raza)', () => {
    expect(frameFor(full, full)).toEqual({ center: [200, 150, 0], radius: 250 })
  })
})
