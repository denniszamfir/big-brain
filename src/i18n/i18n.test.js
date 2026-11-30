import { describe, expect, it } from 'vitest'
import { hasMessage, render, t } from './index.js'
import { countNoun, NOUNS } from './ro.js'

describe('countNoun (regula lui „de”)', () => {
  const apple = NOUNS.apple
  it.each([
    [1, '1 măr'],
    [2, '2 mere'],
    [15, '15 mere'],
    [19, '19 mere'],
    [20, '20 de mere'],
    [47, '47 de mere'],
    [100, '100 de mere'],
    [101, '101 mere'],
    [112, '112 mere'],
    [119, '119 mere'],
    [120, '120 de mere'],
    [305, '305 mere'],
    [999, '999 de mere'],
    [1000, '1000 de mere'],
  ])('%i → „%s”', (n, expected) => {
    expect(countNoun(n, apple)).toBe(expected)
  })
})

describe('t', () => {
  it('completează parametrii', () => {
    expect(t('prompt.parity', { n: 47 })).toBe('Numărul 47 este par sau impar?')
  })

  it('aruncă eroare pentru o cheie lipsă', () => {
    expect(() => t('nu.exista')).toThrow(/Lipsește textul/)
  })

  it('aruncă eroare pentru un parametru lipsă', () => {
    expect(() => t('prompt.parity', {})).toThrow(/Lipsește parametrul/)
  })

  it('folosește funcțiile pentru gramatică', () => {
    expect(t('problem.gain', { name: 'Sof', a: 47, b: 1, noun: 'brick' })).toBe(
      'Sof are 47 de cărămizi și primește încă 1 cărămidă. Câte cărămizi are acum?',
    )
  })

  it('acordă sutele, zecile și unitățile la singular', () => {
    expect(t('hint.place.digits3', { n: 111, h: 1, t: 1, u: 1 })).toBe('111 are 1 sută, 1 zece și 1 unitate.')
    expect(t('hint.place.digits2', { n: 40, t: 4, u: 0 })).toBe('40 are 4 zeci și 0 unități.')
  })

  it('aplică regula lui „de” și în textele de interfață', () => {
    expect(t('exercise.gained', { steps: 1 })).toBe('Ai câștigat 1 pas de construcție.')
  })

  it('surpriza: „Pune-o” pentru femeie, „Pune-l” pentru papagal și bărbat', () => {
    expect(t('surprise.place', { id: 'woman' })).toBe('Pune-o în casă')
    expect(t('surprise.place', { id: 'parrot' })).toBe('Pune-l în casă')
    expect(t('surprise.place', { id: 'man' })).toBe('Pune-l în casă')
    expect(t('surprise.unlocked', { id: 'parrot' })).toBe('Ai deblocat: Papagalul!')
  })

  it('rezumatul: timpul în minute', () => {
    expect(t('summary.minutes', { n: 0 })).toBe('sub 1 min')
    expect(t('summary.minutes', { n: 12 })).toBe('12 min')
    expect(t('summary.minutes', { n: 60 })).toBe('1 h')
    expect(t('summary.minutes', { n: 135 })).toBe('2 h 15 min')
  })

  it('de câte ori a terminat casa (regula lui „de”)', () => {
    expect(t('screen.continue.completed', { n: 2 })).toBe('Ai terminat-o de 2 ori.')
    expect(t('screen.continue.completed', { n: 20 })).toBe('Ai terminat-o de 20 de ori.')
  })

  it('casa terminată: titlul și regula lui „de”', () => {
    expect(t('houseDone.title', { set: 'Casa modernă' })).toBe('Ai construit Casa modernă!')
    expect(t('houseDone.text', { exercises: 80 })).toBe(
      'Ai rezolvat 80 de exerciții și ai pus fiecare piesă la locul ei.',
    )
  })

  it('panoul părinților: regula lui „de”, greșelile și data în română', () => {
    expect(t('parents.solved', { n: 1 })).toBe('1 exercițiu')
    expect(t('parents.solved', { n: 12 })).toBe('12 exerciții')
    expect(t('parents.solved', { n: 20 })).toBe('20 de exerciții')
    expect(t('parents.mistakes.show', { n: 1 })).toBe('Vezi 1 greșeală')
    expect(t('parents.mistakes.show', { n: 5 })).toBe('Vezi 5 greșeli')
    const at = new Date(2026, 10, 30, 10).getTime()
    expect(t('parents.date', { at })).toBe('30 noiembrie 2026')
    expect(t('parents.mistakes.date', { at })).toBe('30 nov')
  })

  it('diploma: regula lui „de” și data în română', () => {
    expect(t('diploma.text', { exercises: 80 })).toBe(
      'a rezolvat 80 de exerciții de matematică și a pus fiecare piesă la locul ei.',
    )
    expect(t('diploma.text', { exercises: 1 })).toBe(
      'a rezolvat 1 exercițiu de matematică și a pus fiecare piesă la locul ei.',
    )
    expect(t('diploma.dateValue', { at: new Date(2026, 10, 30, 10).getTime() })).toBe('30 noiembrie 2026')
  })

  it('render primește { key, params }', () => {
    expect(render({ key: 'prompt.compute' })).toBe('Calculează')
    expect(hasMessage('prompt.compute')).toBe(true)
  })
})
