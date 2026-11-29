import { describe, expect, it } from 'vitest'
import { defaultProgress } from '../storage/progress.js'
import { initialState, reducer } from './state.js'

const fresh = () => initialState(defaultProgress())
const run = (state, ...actions) => actions.reduce(reducer, state)
const complete = () =>
  run(fresh(), { type: 'chooseGrade', grade: 2 }, { type: 'chooseSet', setId: '31153' }, { type: 'chooseTopic', chapterId: 'g2.ch4' })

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
