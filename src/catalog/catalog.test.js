import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { hasMessage } from '../i18n/index.js'
import { CHAPTERS, MIXED_ID } from '../skills/taxonomy.js'
import { assetUrl, GRADES, getSet, getTopic, isAvailableGrade, SETS, TOPICS } from './catalog.js'

describe('catalog', () => {
  it('căile fișierelor din public/ primesc prefixul site-ului (/ local, /big-brain/ pe GitHub Pages)', () => {
    expect(assetUrl('models/casa.mpd')).toBe(`${import.meta.env.BASE_URL}models/casa.mpd`)
    expect(assetUrl('models/casa.mpd')).toBe('/models/casa.mpd') // în teste, prefixul e /
  })

  it('doar clasa a II-a e disponibilă', () => {
    expect(GRADES.filter((g) => g.available).map((g) => g.id)).toEqual([2])
    expect(isAvailableGrade(2)).toBe(true)
    expect(isAvailableGrade(3)).toBe(false)
  })

  it('setul disponibil are model și imagine care există în public/', () => {
    for (const set of SETS.filter((s) => s.available)) {
      expect(existsSync(`public${set.model}`), set.model).toBe(true)
      expect(existsSync(`public${set.image}`), set.image).toBe(true)
    }
  })

  it('subiectele disponibile: „Toate subiectele” primul, apoi capitolele din taxonomie, în ordine', () => {
    expect(TOPICS.filter((t) => t.available).map((t) => t.id)).toEqual([MIXED_ID, ...CHAPTERS.map((c) => c.id)])
    expect(getTopic(MIXED_ID)).toMatchObject({ mixed: true, available: true })
  })

  it('are etichete în română pentru tot', () => {
    for (const g of GRADES) expect(hasMessage(`grade.${g.id}`)).toBe(true)
    for (const s of SETS) expect(hasMessage(`set.${s.id}`)).toBe(true)
    for (const topic of TOPICS) {
      const key = topic.available ? `chapter.${topic.id}` : `topic.${topic.id}`
      expect(hasMessage(key), key).toBe(true)
      if (topic.available) expect(hasMessage(`topic.example.${topic.id}`)).toBe(true)
    }
  })

  it('getSet / getTopic întorc null pentru id-uri necunoscute', () => {
    expect(getSet('31153').available).toBe(true)
    expect(getSet('nimic')).toBeNull()
    expect(getTopic('nimic')).toBeNull()
  })
})
