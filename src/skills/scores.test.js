import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  chapterScores,
  childScore,
  domainScores,
  groupScore,
  levelOf,
  parentStats,
  skillScore,
  skillScores,
  strongAndWeak,
  subjectScores,
  visibleChapters,
} from './scores.js'
import { CHAPTERS, DOMAINS, SKILLS } from './taxonomy.js'

// Statisticile unui skill: `solved` exerciții, dintre care `firstTry` din prima.
const stats = (solved, firstTry) => ({ attempts: solved, solved, firstTry, hinted: 0 })
const progressWith = (skills, sets = {}) => ({ skills, sets })

const ADD = 'math.g2.add100.carry' // capitolul 1 (0–100), domeniul adunare și scădere
const SUB = 'math.g2.sub100.borrow' // capitolul 1 (0–100), domeniul adunare și scădere
const FORM = 'math.g2.num100.form' // capitolul 1 (0–100), domeniul numere
const PROBLEM = 'math.g2.problems.oneOp' // capitolul 3 (împrumut), domeniul probleme

describe('scorul unui skill', () => {
  it('fără exerciții: „nou”, fără procent', () => {
    expect(skillScore(undefined)).toEqual({ solved: 0, firstTry: 0, percent: null, level: 'new' })
  })

  it('sub 5 exerciții: „prea puține”, fără procent', () => {
    expect(skillScore(stats(4, 4))).toMatchObject({ percent: null, level: 'few' })
  })

  it('de la 5 exerciții: procentul din prima', () => {
    expect(skillScore(stats(5, 4))).toMatchObject({ percent: 80, level: 'good' })
  })

  it('pragurile nivelurilor: 59 în lucru, 60 bine, 84 bine, 85 stăpânit', () => {
    expect(levelOf(100, 59)).toBe('learning')
    expect(levelOf(100, 60)).toBe('good')
    expect(levelOf(100, 84)).toBe('good')
    expect(levelOf(100, 85)).toBe('mastered')
    expect(skillScore(stats(100, 59)).level).toBe('learning')
    expect(skillScore(stats(100, 85)).level).toBe('mastered')
  })
})

describe('scorul unui grup (capitol, domeniu, materie)', () => {
  it('e ponderat cu numărul de exerciții', () => {
    // 40 din 40 și 0 din 10 → 40 din 50 = 80%, nu media simplă (50%).
    expect(groupScore([ADD, SUB], { [ADD]: stats(40, 40), [SUB]: stats(10, 0) }).percent).toBe(80)
  })

  it('sub 5 exerciții în tot grupul: fără procent', () => {
    expect(groupScore([ADD, SUB], { [ADD]: stats(2, 2), [SUB]: stats(2, 2) })).toMatchObject({
      solved: 4,
      percent: null,
      level: 'few',
    })
  })
})

describe('capitole, domenii, materii, copil', () => {
  const progress = progressWith({ [ADD]: stats(10, 9), [SUB]: stats(10, 5), [FORM]: stats(5, 5) })

  it('radarul are câte o axă pentru fiecare capitol, în ordinea programei', () => {
    const chapters = chapterScores(progress)
    expect(chapters.map((c) => c.id)).toEqual(CHAPTERS.map((c) => c.id))
    // Capitolul 0–100: 25 de exerciții, 19 din prima.
    expect(chapters[0]).toMatchObject({ id: 'g2.to100', solved: 25, percent: 76 })
    expect(chapters[1]).toMatchObject({ id: 'g2.to1000', solved: 0, percent: null, level: 'new' })
  })

  it('barele: câte una pentru fiecare domeniu (numere, adunare și scădere, probleme, măsurări)', () => {
    const domains = domainScores(progress)
    expect(domains.map((d) => d.id)).toEqual(DOMAINS.map((d) => d.id))
    expect(domains[0].percent).toBe(100)
    expect(domains[1].percent).toBe(70)
    expect(domains[2].percent).toBeNull()
    expect(domains[3].percent).toBeNull()
  })

  it('materia și copilul: 19 din 25 = 76%', () => {
    expect(subjectScores(progress)).toEqual([expect.objectContaining({ id: 'math', solved: 25, percent: 76 })])
    expect(childScore(progress)).toBe(76)
  })

  it('fără exerciții, copilul nu are scor', () => {
    expect(childScore(progressWith({}))).toBeNull()
  })

  it('lista de skill-uri le are pe toate, în ordinea programei', () => {
    expect(skillScores(progress).map((s) => s.id)).toEqual(SKILLS.map((s) => s.id))
  })
})

describe('„Merge bine” și „De exersat”', () => {
  it('cele mai bune 3 de la „Bine” în sus și cele mai slabe 3 sub „Stăpânit”', () => {
    const ids = SKILLS.slice(0, 6).map((s) => s.id)
    const percents = [100, 90, 70, 65, 40, 20]
    const skills = Object.fromEntries(ids.map((id, i) => [id, stats(100, percents[i])]))
    const { strong, weak } = strongAndWeak(progressWith(skills))
    expect(strong.map((s) => s.percent)).toEqual([100, 90, 70])
    expect(weak.map((s) => s.percent)).toEqual([20, 40, 65])
  })

  it('un skill nu apare în ambele liste', () => {
    const { strong, weak } = strongAndWeak(progressWith({ [ADD]: stats(10, 7), [SUB]: stats(10, 8) }))
    expect(strong.map((s) => s.id)).toEqual([SUB, ADD])
    expect(weak).toEqual([])
  })

  it('ignoră skill-urile cu prea puține exerciții; la egalitate rămâne ordinea programei', () => {
    const skills = { [PROBLEM]: stats(10, 10), [FORM]: stats(10, 10), [ADD]: stats(3, 0) }
    const { strong, weak } = strongAndWeak(progressWith(skills))
    expect(strong.map((s) => s.id)).toEqual([FORM, PROBLEM])
    expect(weak).toEqual([])
  })
})

describe('cardurile de sus', () => {
  it('adună exercițiile, timpul și casele terminate', () => {
    const progress = progressWith(
      { [ADD]: stats(10, 9), [FORM]: stats(5, 5) },
      { 31153: { stats: { activeMs: 60000 }, completed: 1 }, castle: { stats: { activeMs: 30000 }, completed: 2 } },
    )
    expect(parentStats(progress)).toEqual({ solved: 15, firstTryPercent: 93, activeMs: 90000, housesDone: 3 })
  })
})

describe('subiectele blocate nu apar', () => {
  afterEach(() => {
    vi.doUnmock('../catalog/catalog.js')
    vi.resetModules()
  })

  it('un capitol blocat în catalog lipsește din radar, bare, listă și totaluri', async () => {
    vi.resetModules()
    vi.doMock('../catalog/catalog.js', async (importOriginal) => {
      const real = await importOriginal()
      return { ...real, getTopic: (id) => (id === 'g2.borrow' ? { id, available: false } : real.getTopic(id)) }
    })
    const scores = await import('./scores.js')
    const progress = progressWith({ [PROBLEM]: stats(10, 10), [ADD]: stats(10, 5) })
    const others = CHAPTERS.map((c) => c.id).filter((id) => id !== 'g2.borrow')
    expect(scores.visibleChapters().map((c) => c.id)).toEqual(others)
    expect(scores.chapterScores(progress)).toHaveLength(others.length)
    expect(scores.domainScores(progress).map((d) => d.id)).not.toContain('math.g2.problems')
    expect(scores.skillScores(progress).map((s) => s.id)).not.toContain(PROBLEM)
    expect(scores.parentStats(progress).solved).toBe(10)
    expect(scores.childScore(progress)).toBe(50)
  })

  it('azi toate capitolele sunt deblocate', () => {
    expect(visibleChapters()).toEqual(CHAPTERS)
  })
})
