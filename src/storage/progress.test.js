import { describe, expect, it } from 'vitest'
import { defaultProgress, loadProgress, saveProgress, setProgressOf, STORAGE_KEY } from './progress.js'

// Un localStorage fals, în memorie.
function memoryStorage(initial = {}) {
  const data = { ...initial }
  return {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value)
    },
    data,
  }
}

describe('progresul', () => {
  it('pornește cu valorile implicite dacă nu e nimic salvat', () => {
    expect(loadProgress(memoryStorage())).toEqual(defaultProgress())
  })

  it('salvează și citește înapoi aceleași date', () => {
    const storage = memoryStorage()
    const progress = { ...defaultProgress(), selection: { grade: 2, setId: '31153', chapterId: 'g2.to1000' } }
    expect(saveProgress(progress, storage)).toBe(true)
    expect(loadProgress(storage)).toEqual(progress)
  })

  it('pornește curat la JSON stricat sau altă versiune', () => {
    expect(loadProgress(memoryStorage({ [STORAGE_KEY]: '{stricat' }))).toEqual(defaultProgress())
    expect(loadProgress(memoryStorage({ [STORAGE_KEY]: '{"version":99}' }))).toEqual(defaultProgress())
  })

  it('completează câmpurile noi lipsă din datele vechi', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify({ version: 1, selection: { grade: 2 } }) })
    const progress = loadProgress(storage)
    expect(progress.selection).toEqual({ grade: 2, setId: null, chapterId: null })
    expect(progress.settings.sound).toBe(true)
    expect(progress.mistakes).toEqual({})
    expect(progress.days).toEqual({})
  })

  it('limba: un vizitator nou urmează browserul (null); progresul vechi, fără limbă, rămâne în română', () => {
    expect(defaultProgress().settings.language).toBeNull()
    const old = memoryStorage({ [STORAGE_KEY]: JSON.stringify({ version: 1, settings: { sound: false } }) })
    expect(loadProgress(old).settings).toEqual({ sound: false, language: 'ro' })
    const chosen = memoryStorage({ [STORAGE_KEY]: JSON.stringify({ version: 1, settings: { language: 'en' } }) })
    expect(loadProgress(chosen).settings.language).toBe('en')
  })

  it('un set salvat înainte de data terminării primește completedAt: null', () => {
    const progress = { ...defaultProgress(), sets: { 31153: { exercisesDone: 80, completed: 1 } } }
    expect(setProgressOf(progress, '31153')).toMatchObject({ completed: 1, completedAt: null, surpriseNames: {} })
  })

  it('nu se blochează dacă browserul refuză stocarea', () => {
    const broken = {
      getItem: () => {
        throw new Error('blocat')
      },
      setItem: () => {
        throw new Error('blocat')
      },
    }
    expect(loadProgress(broken)).toEqual(defaultProgress())
    expect(saveProgress(defaultProgress(), broken)).toBe(false)
    expect(loadProgress(undefined)).toEqual(defaultProgress())
  })

  it('progresul unui set nou începe de la zero', () => {
    expect(setProgressOf(defaultProgress(), '31153').exercisesDone).toBe(0)
  })
})
