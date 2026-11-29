import { describe, expect, it } from 'vitest'
import { defaultProgress, setProgressOf } from '../storage/progress.js'
import { currentExercise } from './session.js'
import { initialState, reducer } from './state.js'

const fresh = () => initialState(defaultProgress())
const run = (state, ...actions) => actions.reduce(reducer, state)
const complete = () =>
  run(
    fresh(),
    { type: 'chooseGrade', grade: 2 },
    { type: 'chooseSet', setId: '31153' },
    { type: 'chooseTopic', chapterId: 'g2.ch4', seed: 1 },
  )

// Rezolvă corect exercițiul curent (și apasă „Continuă” dacă `next`).
function solve(state, { next = true } = {}) {
  const ex = currentExercise(state.progress.currentSeries)
  const answer =
    ex.answer.kind === 'number'
      ? String(ex.answer.value)
          .split('')
          .map((digit) => ({ type: 'session', action: { type: 'type', digit } }))
      : [{ type: 'session', action: { type: 'choose', index: ex.answer.correct } }]
  const actions = [...answer, { type: 'session', action: { type: 'check' } }]
  if (next) actions.push({ type: 'session', action: { type: 'next' } })
  return run(state, ...actions)
}

const house = (state) => setProgressOf(state.progress, '31153')

describe('seria și progresul', () => {
  it('alegerea subiectului pornește o serie nouă', () => {
    const state = complete()
    expect(state.progress.currentSeries).toMatchObject({ chapterId: 'g2.ch4', setId: '31153', index: 0 })
  })

  it('un răspuns corect crește exercițiile rezolvate și statisticile skill-ului', () => {
    const before = complete()
    const skillId = currentExercise(before.progress.currentSeries).skillId
    const after = solve(before, { next: false })
    expect(house(after).exercisesDone).toBe(1)
    expect(house(after).built).toBe(0)
    expect(after.progress.skills[skillId]).toEqual({ attempts: 1, solved: 1, firstTry: 1, hinted: 0 })
  })

  it('„Construiește!” pune pe casă tot ce e rezolvat', () => {
    const state = run(solve(solve(complete())), { type: 'build' })
    expect(house(state)).toMatchObject({ exercisesDone: 2, built: 2 })
    expect(reducer(state, { type: 'build' })).toBe(state)
  })

  it('seria se reia de unde a rămas; alt capitol pornește o serie nouă', () => {
    const midway = solve(solve(complete()))
    const reopened = run(initialState(midway.progress), { type: 'start', seed: 99 })
    expect(reopened.progress.currentSeries.index).toBe(2)
    expect(reopened.progress.currentSeries.seed).toBe('1')
    const other = run(reopened, { type: 'goTo', screen: 'topic' }, { type: 'chooseTopic', chapterId: 'g2.ch2', seed: 5 })
    expect(other.progress.currentSeries).toMatchObject({ chapterId: 'g2.ch2', index: 0 })
  })

  it('după 20 de exerciții: surpriza, piesele rămase se pun automat', () => {
    let state = complete()
    for (let i = 0; i < 20; i++) state = solve(state)
    expect(state.screen).toBe('surprise')
    expect(state.progress.currentSeries).toBeNull()
    expect(state.lastSeries).toMatchObject({ surpriseId: 'woman', solvedBefore: 0, solvedAfter: 20, builtBefore: 0 })
    expect(state.lastSeries.results).toHaveLength(20)
    expect(house(state)).toMatchObject({ exercisesDone: 20, built: 20, seriesDone: 1, surprises: ['woman'] })
    expect(reducer(state, { type: 'goTo', screen: 'seriesSummary' }).screen).toBe('seriesSummary')
    expect(reducer(state, { type: 'back' }).screen).toBe('continue')
  })

  it('seriile 2 și 3 deblochează papagalul și bărbatul; seria 4 duce direct la rezumat', () => {
    let state = complete()
    const ids = []
    for (let series = 1; series <= 4; series++) {
      for (let i = 0; i < 20; i++) state = solve(state)
      ids.push(state.lastSeries.surpriseId)
      expect(state.screen).toBe(series < 4 ? 'surprise' : 'seriesSummary')
      state = reducer(state, { type: 'start', seed: series + 1 })
    }
    expect(ids).toEqual(['woman', 'parrot', 'man', null])
    expect(house(state)).toMatchObject({ exercisesDone: 80, built: 80, seriesDone: 4, surprises: ['woman', 'parrot', 'man'] })
  })

  it('o surpriză se salvează o singură dată, și la progres vechi fără listă de surprize', () => {
    const old = complete()
    const sets = { 31153: { exercisesDone: 0, built: 0, seriesDone: 0 } }
    let state = { ...old, progress: { ...old.progress, sets } }
    for (let i = 0; i < 20; i++) state = solve(state)
    expect(house(state).surprises).toEqual(['woman'])
  })

  it('pașii setului, aflați din 3D, se țin minte în stare', () => {
    const state = reducer(complete(), { type: 'stepsKnown', setId: '31153', count: 266 })
    expect(state.stepCounts).toEqual({ 31153: 266 })
    expect(reducer(state, { type: 'stepsKnown', setId: '31153', count: 266 })).toBe(state)
  })

  it('timpul de lucru pornește de la începutul seriei', () => {
    const started = run(
      fresh(),
      { type: 'chooseGrade', grade: 2 },
      { type: 'chooseSet', setId: '31153' },
      { type: 'chooseTopic', chapterId: 'g2.ch4', seed: 1000 },
      { type: 'session', action: { type: 'hint', at: 4000 } },
    )
    expect(started.progress.currentSeries.activeMs).toBe(3000)
  })

  it('o serie salvată pentru un capitol inexistent se aruncă la pornire', () => {
    const progress = { ...complete().progress, currentSeries: { chapterId: 'nimic', setId: '31153' } }
    expect(initialState(progress).progress.currentSeries).toBeNull()
  })
})

describe('flow-ul de alegere', () => {
  it('prima vizită începe cu alegerea clasei', () => {
    expect(fresh().screen).toBe('grade')
  })

  it('clasa → setul → subiectul → exerciții', () => {
    const a = run(fresh(), { type: 'chooseGrade', grade: 2 })
    expect(a.screen).toBe('set')
    const b = reducer(a, { type: 'chooseSet', setId: '31153' })
    expect(b.screen).toBe('topic')
    const c = reducer(b, { type: 'chooseTopic', chapterId: 'g2.ch4' })
    expect(c.screen).toBe('exercises')
    expect(c.progress.selection).toEqual({ grade: 2, setId: '31153', chapterId: 'g2.ch4' })
  })

  it('opțiunile „în curând” nu se pot alege', () => {
    const state = fresh()
    expect(reducer(state, { type: 'chooseGrade', grade: 3 })).toBe(state)
    const onSet = run(state, { type: 'chooseGrade', grade: 2 })
    expect(reducer(onSet, { type: 'chooseSet', setId: 'castle' })).toBe(onSet)
    const onTopic = reducer(onSet, { type: 'chooseSet', setId: '31153' })
    expect(reducer(onTopic, { type: 'chooseTopic', chapterId: 'mul' })).toBe(onTopic)
  })

  it('la revenire, cu selecția completă, pornește din „Continuă”', () => {
    expect(initialState(complete().progress).screen).toBe('continue')
    expect(reducer(initialState(complete().progress), { type: 'start' }).screen).toBe('exercises')
  })

  it('„Înapoi” urcă pe flow; din exerciții duce la „Continuă”', () => {
    const done = complete()
    expect(reducer(done, { type: 'back' }).screen).toBe('continue')
    const onTopic = reducer(done, { type: 'goTo', screen: 'topic' })
    expect(reducer(onTopic, { type: 'back' }).screen).toBe('set')
    expect(run(onTopic, { type: 'back' }, { type: 'back' }).screen).toBe('grade')
    expect(reducer(fresh(), { type: 'back' }).screen).toBe('grade')
  })

  it('„Schimbă subiectul” păstrează clasa și setul', () => {
    const changed = run(complete(), { type: 'goTo', screen: 'topic' }, { type: 'chooseTopic', chapterId: 'g2.ch2' })
    expect(changed.progress.selection).toEqual({ grade: 2, setId: '31153', chapterId: 'g2.ch2' })
  })

  it('sunetul se poate opri și porni', () => {
    const off = reducer(fresh(), { type: 'toggleSound' })
    expect(off.progress.settings.sound).toBe(false)
    expect(reducer(off, { type: 'toggleSound' }).progress.settings.sound).toBe(true)
  })

  it('ignoră acțiuni și ecrane necunoscute', () => {
    const state = fresh()
    expect(reducer(state, { type: 'nimic' })).toBe(state)
    expect(reducer(state, { type: 'goTo', screen: 'nimic' })).toBe(state)
  })
})
