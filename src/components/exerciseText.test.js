import { describe, expect, it } from 'vitest'
import { generate } from '../exercises/registry.js'
import { createRng } from '../exercises/rng.js'
import { setLanguage } from '../i18n/index.js'
import { SKILLS } from '../skills/taxonomy.js'
import { answerText, correctText, describeMistake, exerciseText } from './exerciseText.js'

describe('exercițiul pe un rând', () => {
  it('calcul cu loc gol', () => {
    expect(exerciseText({ kind: 'expr', tokens: [47, '+', 38, '=', null] })).toBe('47 + 38 = ?')
    expect(exerciseText({ kind: 'expr', tokens: [63, '-', null, '=', 46] })).toBe('63 − ? = 46')
    expect(exerciseText({ kind: 'expr', tokens: [34, 'cm', '+', 25, 'cm', '=', null, 'cm'] })).toBe('34 cm + 25 cm = ? cm')
    expect(exerciseText({ kind: 'expr', tokens: [7, '*', 8, '=', null] })).toBe('7 × 8 = ?')
    expect(exerciseText({ kind: 'expr', tokens: [56, '/', 8, '=', null] })).toBe('56 : 8 = ?')
    setLanguage('en')
    expect(exerciseText({ kind: 'expr', tokens: [56, '/', 8, '=', null] })).toBe('56 ÷ 8 = ?')
    setLanguage('ro')
  })

  it('comparație, ordine, număr, ceas, bani', () => {
    expect(exerciseText({ kind: 'compare', left: 45, right: 54 })).toBe('45 ? 54')
    expect(exerciseText({ kind: 'places', hundreds: 3, tens: 1, units: 7 })).toBe('3 sute, 1 zece, 7 unități')
    expect(exerciseText({ kind: 'number', value: 21 })).toBe('21')
    expect(exerciseText({ kind: 'clock', h: 3, m: 5 })).toBe('ceasul arată 3:05')
    const bills = [50, 10, 1].map((value) => ({ type: 'bill', value }))
    expect(exerciseText({ kind: 'money', items: bills })).toBe('50 de lei + 10 lei + 1 leu')
    expect(exerciseText({ kind: 'money', items: [{ type: 'coin', value: 1 }] })).toBe('1 ban')
    expect(exerciseText({ kind: 'none' })).toBe('')
  })

  it('răspunsul: numărul tastat sau varianta aleasă', () => {
    const parity = { kind: 'choice', options: ['even', 'odd'], correct: 1 }
    expect(answerText(parity, 0)).toBe('par')
    expect(correctText(parity)).toBe('impar')
    expect(answerText({ kind: 'number', value: 85 }, '75')).toBe('75')
    expect(correctText({ kind: 'number', value: 85 })).toBe('85')
    expect(answerText({ kind: 'choice', options: [[12, 30, 45], [45, 30, 12]], correct: 0 }, 1)).toBe('45,  30,  12')
    // O variantă poate fi un text tradus (ex. o zi a săptămânii) sau o oră.
    expect(correctText({ kind: 'choice', options: ['3:15', { key: 'choice.odd', params: {} }], correct: 1 })).toBe('impar')
    expect(correctText({ kind: 'choice', options: ['3:15', '3:45'], correct: 0 })).toBe('3:15')
  })

  it('o greșeală salvată, gata de afișat; una stricată întoarce null', () => {
    const mistake = {
      prompt: { key: 'prompt.parity', params: { n: 21 } },
      body: { kind: 'number', value: 21 },
      answer: { kind: 'choice', options: ['even', 'odd'], correct: 1 },
      given: 0,
      at: 1000,
    }
    expect(describeMistake(mistake)).toEqual({
      prompt: 'Numărul 21 este par sau impar?',
      body: '21',
      given: 'par',
      correct: 'impar',
      at: 1000,
    })
    expect(describeMistake({ ...mistake, prompt: { key: 'nu.mai.exista' } })).toBeNull()
    expect(describeMistake({})).toBeNull()
  })

  it('orice exercițiu generat se poate scrie pe un rând, fără erori', () => {
    for (const skill of SKILLS) {
      for (let seed = 0; seed < 50; seed++) {
        const exercise = generate(skill.id, createRng(seed))
        expect(typeof exerciseText(exercise.body)).toBe('string')
        expect(correctText(exercise.answer)).not.toBe('')
      }
    }
  })
})
