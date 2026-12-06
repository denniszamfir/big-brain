// Teste generale: toate skill-urile, verificarea răspunsului și seria.
import { describe, expect, it } from 'vitest'
import { LANGUAGES, render, setLanguage, t } from '../i18n/index.js'
import { CHAPTERS, getSkill, MIXED_ID, SKILLS } from '../skills/taxonomy.js'
import { checkAnswer } from './check.js'
import { GENERATORS, generate } from './registry.js'
import { createRng } from './rng.js'
import { buildSeries } from './series.js'

const BODY_KINDS = new Set(['expr', 'compare', 'places', 'number', 'text', 'clock', 'money', 'none'])
// Fără parametri lipsă și fără acorduri greșite de tipul „1 zeci”, „1 mere” (sau „1 tens”, „1 apples”).
const clean = (text, language) => {
  expect(text).not.toMatch(/undefined|NaN|\{|\}/)
  expect(text).not.toMatch(/(^|[^\d])1 (zeci|sute|unități|mere|cărămizi|creioane|cărți|flori|bomboane|abțibilduri|piese|lei|bani|zile|săptămâni|ani)\b/)
  expect(text).not.toMatch(/(^|[^\d])1 (tens|hundreds|ones|apples|bricks|pencils|books|flowers|sweets|stickers|pieces|lei|bani|days|weeks|years)\b/)
  // „20 de lei”, nu „20 lei” (doar în română).
  if (language === 'ro') expect(text).not.toMatch(/\b([2-9]\d|100) (lei|bani)\b/)
}

// Textele exercițiilor, în limba dată (cerința, problema, toți pașii indiciului).
function checkTexts(ex, language) {
  setLanguage(language)
  try {
    clean(render(ex.prompt), language)
    if (ex.body.kind === 'text') clean(t(ex.body.key, ex.body.params), language)
    if (ex.body.caption) clean(render(ex.body.caption), language)
    for (const step of ex.hint) clean(render(step), language)
  } finally {
    setLanguage('ro')
  }
}

describe('registry', () => {
  it('fiecare skill din taxonomie are generator, și invers', () => {
    expect(Object.keys(GENERATORS).sort()).toEqual(SKILLS.map((s) => s.id).sort())
  })

  it.each(SKILLS.map((s) => s.id))('%s: exercițiu complet, afișabil și reproductibil', (skillId) => {
    for (let seed = 1; seed <= 2000; seed++) {
      const ex = generate(skillId, createRng(seed))
      expect(ex.id.startsWith(`${skillId}#`)).toBe(true)
      expect(ex.chapterId).toBe(getSkill(skillId).chapter)
      expect(BODY_KINDS.has(ex.body.kind)).toBe(true)
      expect(ex.hint.length).toBeGreaterThan(0)
      for (const language of LANGUAGES) checkTexts(ex, language)

      if (ex.answer.kind === 'number') {
        expect(Number.isInteger(ex.answer.value)).toBe(true)
        expect(ex.answer.value).toBeGreaterThanOrEqual(0)
        expect(checkAnswer(ex, String(ex.answer.value))).toBe(true)
      } else {
        const keys = ex.answer.options.map((o) => JSON.stringify(o))
        expect(new Set(keys).size).toBe(keys.length)
        expect(ex.answer.options.length).toBeGreaterThanOrEqual(2)
        expect(checkAnswer(ex, ex.answer.correct)).toBe(true)
      }
    }
    expect(generate(skillId, createRng(99))).toEqual(generate(skillId, createRng(99)))
  })
})

describe('checkAnswer', () => {
  const numeric = { answer: { kind: 'number', value: 75 } }
  const choice = { answer: { kind: 'choice', options: ['<', '=', '>'], correct: 2 } }

  it('acceptă răspunsul numeric corect, și cu spații sau zerouri în față', () => {
    expect(checkAnswer(numeric, '75')).toBe(true)
    expect(checkAnswer(numeric, ' 75 ')).toBe(true)
    expect(checkAnswer(numeric, '075')).toBe(true)
    expect(checkAnswer(numeric, 75)).toBe(true)
  })

  it('respinge răspunsuri greșite sau goale', () => {
    expect(checkAnswer(numeric, '76')).toBe(false)
    expect(checkAnswer(numeric, '')).toBe(false)
    expect(checkAnswer(numeric, '7a')).toBe(false)
    expect(checkAnswer(numeric, undefined)).toBe(false)
  })

  it('variantele se verifică după index', () => {
    expect(checkAnswer(choice, 2)).toBe(true)
    expect(checkAnswer(choice, 0)).toBe(false)
  })
})

describe('buildSeries', () => {
  it('are 20 de exerciții unice (fiecare capitol și „Toate subiectele”)', () => {
    for (const chapterId of [...CHAPTERS.map((c) => c.id), MIXED_ID]) {
      for (let seed = 1; seed <= 200; seed++) {
        const series = buildSeries({ seed, chapterId, count: 20 })
        expect(series).toHaveLength(20)
        expect(new Set(series.map((e) => e.id)).size).toBe(20)
      }
    }
  })

  it('capitolul 1 are doar exerciții din capitolul 1', () => {
    const series = buildSeries({ seed: 1, chapterId: 'g2.to100', count: 20 })
    expect(series.every((e) => e.chapterId === 'g2.to100')).toBe(true)
  })

  it('capitolul 3 (împrumut): 12 din capitolul curent, 8 recapitulare din capitolele 1–2', () => {
    const series = buildSeries({ seed: 7, chapterId: 'g2.borrow', count: 20 })
    const current = series.filter((e) => e.chapterId === 'g2.borrow')
    const review = series.filter((e) => e.chapterId !== 'g2.borrow')
    expect(current).toHaveLength(12)
    expect(review).toHaveLength(8)
    expect(review.every((e) => ['g2.to100', 'g2.to1000'].includes(e.chapterId))).toBe(true)
  })

  it('capitolul curent își folosește toate skill-urile (capitolul comasat 100–1000 are 12)', () => {
    const series = buildSeries({ seed: 3, chapterId: 'g2.to1000', count: 20 })
    const used = new Set(series.filter((e) => e.chapterId === 'g2.to1000').map((e) => e.skillId))
    expect(used.size).toBe(12)
  })

  it('„Toate subiectele”: număr egal din fiecare capitol (restul la capitole alese la întâmplare)', () => {
    const perChapter = Math.floor(20 / CHAPTERS.length)
    for (let seed = 1; seed <= 200; seed++) {
      const series = buildSeries({ seed, chapterId: MIXED_ID, count: 20 })
      const counts = CHAPTERS.map((chapter) => series.filter((e) => e.chapterId === chapter.id).length)
      expect(counts.every((n) => n === perChapter || n === perChapter + 1), `seed ${seed}`).toBe(true)
      expect(counts.reduce((a, b) => a + b, 0)).toBe(20)
      CHAPTERS.forEach((chapter, i) => {
        // n exerciții dintr-un capitol cu ≥ n skill-uri → n skill-uri diferite.
        const fromChapter = series.filter((e) => e.chapterId === chapter.id)
        expect(new Set(fromChapter.map((e) => e.skillId)).size).toBe(Math.min(counts[i], chapter.skills.length))
      })
    }
  })

  it('„Toate subiectele” cu mai puține exerciții decât subiecte: subiecte diferite, iar în timp apar toate', () => {
    const seen = new Set()
    for (let seed = 1; seed <= 200; seed++) {
      const series = buildSeries({ seed, chapterId: MIXED_ID, count: 8 })
      expect(series).toHaveLength(8)
      const chapters = series.map((e) => e.chapterId)
      expect(new Set(chapters).size).toBe(8)
      chapters.forEach((id) => seen.add(id))
    }
    expect(seen.size).toBe(CHAPTERS.length)
  })

  it('seria de 8 dintr-un capitol din programă: 5 din capitol, 3 recapitulare', () => {
    const series = buildSeries({ seed: 4, chapterId: 'g2.borrow', count: 8 })
    expect(series).toHaveLength(8)
    expect(series.filter((e) => e.chapterId === 'g2.borrow')).toHaveLength(5)
  })

  it('fără lungime, seria nu se poate construi', () => {
    expect(() => buildSeries({ seed: 1, chapterId: 'g2.to100' })).toThrow()
  })

  it('același seed → aceeași serie; alt seed → altă serie', () => {
    const ids = (seed) => buildSeries({ seed, chapterId: 'g2.borrow', count: 20 }).map((e) => e.id)
    expect(ids('a')).toEqual(ids('a'))
    expect(ids('a')).not.toEqual(ids('b'))
  })
})
