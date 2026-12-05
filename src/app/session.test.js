import { describe, expect, it } from 'vitest'
import { currentExercise, IDLE_CAP_MS, newSession, seriesExercises, sessionReducer } from './session.js'

const run = (session, ...actions) => actions.reduce(sessionReducer, session)

// O serie al cărei prim exercițiu are răspuns numeric (capitolul 4: calcule).
function numericSession() {
  for (let seed = 1; seed < 200; seed++) {
    const s = newSession({ seed, chapterId: 'g2.to1000', setId: '31153' })
    if (currentExercise(s).answer.kind === 'number') return s
  }
  throw new Error('nu am găsit')
}

function choiceSession() {
  for (let seed = 1; seed < 500; seed++) {
    const s = newSession({ seed, chapterId: 'g2.to100', setId: '31153' })
    if (currentExercise(s).answer.kind === 'choice') return s
  }
  throw new Error('nu am găsit')
}

const typeAnswer = (session, value) => run(session, ...String(value).split('').map((digit) => ({ type: 'type', digit })))
const wrongValue = (session) => currentExercise(session).answer.value + 1
const rightValue = (session) => currentExercise(session).answer.value

describe('o serie', () => {
  it('are 20 de exerciții reconstruite din seed', () => {
    const s = numericSession()
    expect(seriesExercises(s)).toHaveLength(20)
    expect(seriesExercises({ ...s })).toBe(seriesExercises(s))
  })

  it('scrie și șterge cifre; maxim 4', () => {
    let s = run(numericSession(), { type: 'type', digit: '4' }, { type: 'type', digit: '7' })
    expect(s.input).toBe('47')
    s = sessionReducer(s, { type: 'erase' })
    expect(s.input).toBe('4')
    s = typeAnswer(s, '12345')
    expect(s.input).toHaveLength(4)
  })

  it('„Verifică” nu face nimic fără răspuns', () => {
    const s = numericSession()
    expect(sessionReducer(s, { type: 'check' })).toBe(s)
  })

  it('răspuns corect din prima: „N la rând” crește, rezultatul e „din prima”', () => {
    const s = run(typeAnswer(numericSession(), rightValue(numericSession())), { type: 'check' })
    expect(s.phase).toBe('correct')
    expect(s.combo).toBe(1)
    expect(s.results[0]).toMatchObject({ attempts: 1, firstTry: true, usedHint: false })
  })

  it('prima greșeală arată un pas de indiciu; a doua îi arată pe toți', () => {
    const start = numericSession()
    const steps = currentExercise(start).hint.length
    let s = run(typeAnswer(start, wrongValue(start)), { type: 'check' })
    expect(s.phase).toBe('wrong')
    expect(s.hintsShown).toBe(1)
    expect(s.combo).toBe(0)
    s = run(typeAnswer(sessionReducer(s, { type: 'retry' }), wrongValue(start)), { type: 'check' })
    expect(s.attempts).toBe(2)
    expect(s.hintsShown).toBe(steps)
  })

  it('nu trece mai departe până nu răspunde corect', () => {
    const start = numericSession()
    let s = start
    for (let i = 0; i < 5; i++) {
      s = run(typeAnswer(sessionReducer(s, { type: 'retry' }), wrongValue(start)), { type: 'check' })
      expect(sessionReducer(s, { type: 'next' })).toBe(s)
    }
    s = run(typeAnswer(sessionReducer(s, { type: 'retry' }), rightValue(start)), { type: 'check' })
    expect(s.phase).toBe('correct')
    expect(s.results[0]).toMatchObject({ attempts: 6, firstTry: false })
    expect(sessionReducer(s, { type: 'next' }).index).toBe(1)
  })

  it('după o greșeală, o cifră nouă pornește direct o încercare nouă', () => {
    const start = numericSession()
    const s = run(typeAnswer(start, wrongValue(start)), { type: 'check' }, { type: 'type', digit: '3' })
    expect(s.phase).toBe('answering')
    expect(s.input).toBe('3')
  })

  it('indiciul cerut înainte de răspuns: nu mai e „din prima”', () => {
    const start = numericSession()
    const hinted = sessionReducer(start, { type: 'hint' })
    expect(hinted.hintsShown).toBe(1)
    const done = run(typeAnswer(hinted, rightValue(start)), { type: 'check' })
    expect(done.results[0]).toMatchObject({ attempts: 1, firstTry: false, usedHint: true })
    expect(done.combo).toBe(0)
  })

  it('variantele: alegi un index, verifici, iar varianta greșită arată indiciul', () => {
    const start = choiceSession()
    const { correct, options } = currentExercise(start).answer
    const wrong = (correct + 1) % options.length
    let s = run(start, { type: 'choose', index: wrong }, { type: 'check' })
    expect(s.phase).toBe('wrong')
    s = run(s, { type: 'choose', index: correct }, { type: 'check' })
    expect(s.phase).toBe('correct')
    expect(sessionReducer(start, { type: 'choose', index: 99 })).toBe(start)
    expect(sessionReducer(start, { type: 'type', digit: '4' })).toBe(start)
  })

  it('după 20 de exerciții rezolvate, seria e „done”', () => {
    let s = numericSession()
    for (let i = 0; i < 20; i++) {
      const ex = currentExercise(s)
      s =
        ex.answer.kind === 'number'
          ? run(typeAnswer(s, ex.answer.value), { type: 'check' }, { type: 'next' })
          : run(s, { type: 'choose', index: ex.answer.correct }, { type: 'check' }, { type: 'next' })
    }
    expect(s.phase).toBe('done')
    expect(s.results).toHaveLength(20)
    expect(s.combo).toBe(20)
  })
})

describe('timpul de lucru', () => {
  const digit = (s, at) => sessionReducer(s, { type: 'type', digit: '1', at })

  it('adună timpul dintre acțiuni, de la pornirea seriei', () => {
    const s = newSession({ seed: 1, chapterId: 'g2.to1000', setId: '31153', at: 1000 })
    const after = run(s, { type: 'type', digit: '1', at: 4000 }, { type: 'erase', at: 6000 })
    expect(after.activeMs).toBe(5000)
    expect(after.lastAt).toBe(6000)
  })

  it('o pauză lungă contează cel mult 2 minute', () => {
    const s = numericSession()
    const started = digit({ ...s, lastAt: 0 }, 0)
    const afterBreak = sessionReducer(started, { type: 'erase', at: 3 * 24 * 3600 * 1000 })
    expect(afterBreak.activeMs).toBe(IDLE_CAP_MS)
  })

  it('o acțiune fără efect nu mută ceasul', () => {
    const s = { ...numericSession(), lastAt: 0 }
    expect(sessionReducer(s, { type: 'retry', at: 5000 })).toBe(s)
  })

  it('o serie salvată înainte de cronometru (fără activeMs) merge mai departe', () => {
    const { activeMs, lastAt, ...old } = numericSession()
    expect(activeMs).toBe(0)
    expect(lastAt).toBeNull()
    const first = digit(old, 1000)
    expect(first.activeMs).toBe(0)
    expect(sessionReducer(first, { type: 'erase', at: 3000 }).activeMs).toBe(2000)
  })

  it('fără `at` (ex. în teste vechi), timpul nu se schimbă', () => {
    const s = numericSession()
    expect(sessionReducer(s, { type: 'type', digit: '1' }).activeMs).toBe(0)
  })
})

describe('sări (modul de test)', () => {
  it('rezolvă exercițiul ca sărit și trece direct la următorul', () => {
    const s = numericSession()
    const after = sessionReducer(s, { type: 'skip' })
    expect(after.index).toBe(1)
    expect(after.phase).toBe('answering')
    expect(after.results).toEqual([expect.objectContaining({ skipped: true, firstTry: false })])
    expect(after.combo).toBe(0)
  })

  it('după o greșeală tot sare; pe un exercițiu deja rezolvat doar trece mai departe', () => {
    const s = numericSession()
    const wrong = run(typeAnswer(s, wrongValue(s)), { type: 'check' })
    expect(sessionReducer(wrong, { type: 'skip' }).index).toBe(1)
    const solved = run(typeAnswer(s, rightValue(s)), { type: 'check' })
    const next = sessionReducer(solved, { type: 'skip' })
    expect(next.index).toBe(1)
    expect(next.results).toHaveLength(1) // nu se adaugă un al doilea rezultat
    expect(next.results[0].skipped).toBeUndefined()
  })

  it('20 de sărituri termină seria', () => {
    let s = numericSession()
    for (let i = 0; i < 20; i++) s = sessionReducer(s, { type: 'skip' })
    expect(s.phase).toBe('done')
    expect(s.results).toHaveLength(20)
  })
})
