import { describe, expect, it } from 'vitest'
import { getSet } from '../catalog/catalog.js'
import { dayKey } from '../skills/history.js'
import { defaultProgress, setProgressOf } from '../storage/progress.js'
import { currentExercise } from './session.js'
import { cleanName, initialState, reducer } from './state.js'

// Lungimea unei serii și câte exerciții are casa, din catalog (32 de exerciții în serii de 8).
const SERIES = getSet('31153').seriesLength
const TOTAL = getSet('31153').exercises

const fresh = () => initialState(defaultProgress())
const run = (state, ...actions) => actions.reduce(reducer, state)
const complete = () =>
  run(
    fresh(),
    { type: 'chooseGrade', grade: 2 },
    { type: 'chooseSet', setId: '31153' },
    { type: 'chooseTopic', chapterId: 'g2.to1000', seed: 1 },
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

// Răspunde greșit la exercițiul curent (la `at`), apoi „Mai încearcă”.
function answerWrong(state, at = 5000) {
  const ex = currentExercise(state.progress.currentSeries)
  const answer =
    ex.answer.kind === 'number'
      ? [...String(ex.answer.value + 1)].map((digit) => ({ type: 'type', digit, at }))
      : [{ type: 'choose', index: (ex.answer.correct + 1) % ex.answer.options.length, at }]
  const actions = [...answer, { type: 'check', at }, { type: 'retry', at }]
  return run(state, ...actions.map((action) => ({ type: 'session', action })))
}

describe('numele surprizelor', () => {
  // Seria 1 terminată cu tasta „=”: apare surpriza (femeia).
  const atSurprise = () => {
    let state = complete()
    for (let i = 0; i < SERIES; i++) state = reducer(state, { type: 'session', action: { type: 'skip' } })
    return state
  }
  const names = (state) => house(state).surpriseNames

  it('cleanName: fără spații la capete sau duble, cel mult 20 de caractere', () => {
    expect(cleanName('  Ana  ')).toBe('Ana')
    expect(cleanName('Ana   Maria')).toBe('Ana Maria')
    expect(cleanName('   ')).toBe('')
    expect(cleanName(undefined)).toBe('')
    expect(cleanName('Abcdefghijklmnopqrstuvwxyz')).toBe('Abcdefghijklmnopqrst')
    expect(cleanName('Abcdefghijklmnopqrs tuv')).toBe('Abcdefghijklmnopqrs')
  })

  it('numele se salvează pentru surpriza abia câștigată', () => {
    const state = atSurprise()
    expect(state.screen).toBe('surprise')
    const named = reducer(state, { type: 'nameSurprise', name: '  Ana  ' })
    expect(names(named)).toEqual({ woman: 'Ana' })
  })

  it('un nume gol nu se salvează, iar un nume dat nu se mai schimbă', () => {
    const state = atSurprise()
    expect(reducer(state, { type: 'nameSurprise', name: '   ' })).toBe(state)
    const named = reducer(state, { type: 'nameSurprise', name: 'Ana' })
    expect(reducer(named, { type: 'nameSurprise', name: 'Maria' })).toBe(named)
  })

  it('fără surpriză abia câștigată, numele e ignorat', () => {
    const state = complete()
    expect(reducer(state, { type: 'nameSurprise', name: 'Ana' })).toBe(state)
  })

  it('„Construiește-o din nou” golește numele, ca Sof să aleagă altele', () => {
    const named = reducer(atSurprise(), { type: 'nameSurprise', name: 'Ana' })
    expect(names(reducer(named, { type: 'rebuildSet' }))).toEqual({})
  })
})

describe('greșelile concrete (pentru panoul părinților)', () => {
  it('un răspuns greșit salvează exercițiul și ce a tastat Sof', () => {
    const before = complete()
    const ex = currentExercise(before.progress.currentSeries)
    const after = answerWrong(before, 1234)
    expect(after.progress.mistakes[ex.skillId]).toEqual([
      { prompt: ex.prompt, body: ex.body, answer: ex.answer, given: String(ex.answer.value + 1), at: 1234 },
    ])
  })

  it('la variante se salvează indexul variantei alese', () => {
    // Capitolul 1 are comparații și par/impar; căutăm primul exercițiu cu variante.
    let state = run(complete(), { type: 'goTo', screen: 'topic' }, { type: 'chooseTopic', chapterId: 'g2.to100', seed: 3 })
    while (currentExercise(state.progress.currentSeries).answer.kind !== 'choice') state = solve(state)
    const ex = currentExercise(state.progress.currentSeries)
    const after = answerWrong(state)
    expect(after.progress.mistakes[ex.skillId][0].given).toBe((ex.answer.correct + 1) % ex.answer.options.length)
  })

  it('păstrează doar ultimele 5 greșeli per skill, cele mai noi primele', () => {
    let state = complete()
    const { skillId } = currentExercise(state.progress.currentSeries)
    for (let i = 1; i <= 6; i++) state = answerWrong(state, i)
    expect(state.progress.mistakes[skillId].map((m) => m.at)).toEqual([6, 5, 4, 3, 2])
  })

  it('un răspuns corect sau un exercițiu sărit cu „=” nu adaugă greșeli', () => {
    const solved = solve(complete())
    const skipped = reducer(solved, { type: 'session', action: { type: 'skip' } })
    expect(skipped.progress.mistakes).toEqual({})
  })

  it('merge și cu progresul salvat înainte de greșeli (fără câmpul `mistakes`)', () => {
    const { mistakes: _, ...old } = complete().progress
    const after = answerWrong(initialState(old))
    expect(Object.values(after.progress.mistakes)).toHaveLength(1)
  })

  it('„Construiește-o din nou” păstrează greșelile', () => {
    const wrong = answerWrong(complete())
    const rebuilt = reducer(wrong, { type: 'rebuildSet' })
    expect(rebuilt.progress.mistakes).toEqual(wrong.progress.mistakes)
  })
})

describe('modul de test: sări', () => {
  it('o serie de sărituri: casa crește, apare surpriza, dar statisticile pe skill-uri rămân curate', () => {
    let state = complete()
    for (let i = 0; i < SERIES; i++) state = reducer(state, { type: 'session', action: { type: 'skip' } })
    expect(state.screen).toBe('surprise')
    expect(house(state)).toMatchObject({ exercisesDone: SERIES, built: SERIES, seriesDone: 1, surprises: ['woman'] })
    expect(house(state).stats).toMatchObject({ solved: SERIES, firstTry: 0 })
    expect(state.progress.skills).toEqual({})
  })

  it('un exercițiu rezolvat normal, apoi „=”: se numără o singură dată', () => {
    const solved = solve(complete(), { next: false })
    const skipped = reducer(solved, { type: 'session', action: { type: 'skip' } })
    expect(house(skipped).exercisesDone).toBe(1)
    expect(skipped.progress.currentSeries.index).toBe(1)
  })
})

describe('seria și progresul', () => {
  it('alegerea subiectului pornește o serie nouă', () => {
    const state = complete()
    expect(state.progress.currentSeries).toMatchObject({ chapterId: 'g2.to1000', setId: '31153', index: 0 })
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
    const other = run(reopened, { type: 'goTo', screen: 'topic' }, { type: 'chooseTopic', chapterId: 'g2.to100', seed: 5 })
    expect(other.progress.currentSeries).toMatchObject({ chapterId: 'g2.to100', index: 0 })
  })

  it('după o serie întreagă: surpriza, piesele rămase se pun automat', () => {
    let state = complete()
    for (let i = 0; i < SERIES; i++) state = solve(state)
    expect(state.screen).toBe('surprise')
    expect(state.progress.currentSeries).toBeNull()
    expect(state.lastSeries).toMatchObject({ surpriseId: 'woman', solvedBefore: 0, solvedAfter: SERIES, builtBefore: 0 })
    expect(state.lastSeries.results).toHaveLength(SERIES)
    expect(house(state)).toMatchObject({ exercisesDone: SERIES, built: SERIES, seriesDone: 1, surprises: ['woman'] })
    expect(reducer(state, { type: 'goTo', screen: 'seriesSummary' }).screen).toBe('seriesSummary')
    expect(reducer(state, { type: 'back' }).screen).toBe('continue')
  })

  it('seriile 2 și 3 deblochează papagalul și bărbatul; seria 4 duce la casa terminată', () => {
    let state = complete()
    const ids = []
    for (let series = 1; series <= 4; series++) {
      for (let i = 0; i < SERIES; i++) state = solve(state)
      ids.push(state.lastSeries.surpriseId)
      expect(state.screen).toBe(series < 4 ? 'surprise' : 'houseDone')
      state = reducer(state, { type: 'start', seed: series + 1 })
    }
    expect(ids).toEqual(['woman', 'parrot', 'man', null])
    // Data terminării = ultima acțiune din seria a 4-a; solve() nu trimite `at`, deci rămâne
    // momentul pornirii seriei (seed: 4).
    expect(house(state).completedAt).toBe(4)
    expect(house(reducer(state, { type: 'rebuildSet' })).completedAt).toBe(4)
    expect(house(state)).toMatchObject({
      exercisesDone: TOTAL,
      built: TOTAL,
      seriesDone: 4,
      surprises: ['woman', 'parrot', 'man'],
      completed: 1,
    })
  })

  it('statisticile setului adună toate seriile (exerciții, din prima, timp)', () => {
    let state = complete()
    for (let series = 1; series <= 2; series++) {
      for (let i = 0; i < SERIES; i++) state = solve(state)
      state = reducer(state, { type: 'start', seed: series + 1 })
    }
    // solve() nu trimite `at`, deci timpul de lucru rămâne 0; aici verificăm adunarea.
    expect(house(state).stats).toEqual({ solved: 2 * SERIES, firstTry: 2 * SERIES, activeMs: 0 })
  })

  it('timpul seriei se adună la statisticile setului', () => {
    let state = complete()
    for (let i = 0; i < SERIES; i++) {
      const ex = currentExercise(state.progress.currentSeries)
      const at = 1000 + i * 30000 // un exercițiu la 30 s
      const answer =
        ex.answer.kind === 'number'
          ? [...String(ex.answer.value)].map((digit) => ({ type: 'type', digit, at }))
          : [{ type: 'choose', index: ex.answer.correct, at }]
      for (const action of [...answer, { type: 'check', at }, { type: 'next', at }]) {
        state = reducer(state, { type: 'session', action })
      }
    }
    // Seria a pornit la momentul 1 (seed: 1), deci primul exercițiu mai adaugă 999 ms.
    expect(house(state).stats.activeMs).toBe(999 + (SERIES - 1) * 30000)
  })

  it('pe o casă terminată nu mai pornesc serii', () => {
    let state = complete()
    for (let i = 0; i < TOTAL; i++) {
      state = solve(state)
      if (!state.progress.currentSeries) state = reducer(state, { type: 'start', seed: i })
    }
    state = reducer(state, { type: 'goTo', screen: 'continue' })
    expect(state.progress.currentSeries).toBeNull()
    expect(reducer(state, { type: 'start', seed: 99 })).toBe(state)
    const topic = reducer(state, { type: 'chooseTopic', chapterId: 'g2.to100', seed: 99 })
    expect(topic.screen).toBe('continue')
    expect(topic.progress.selection.chapterId).toBe('g2.to100')
    expect(topic.progress.currentSeries).toBeNull()
  })

  it('ultimul exercițiu rezolvat, dar fără „Continuă”: seria se reia și se termină cu casa', () => {
    let state = complete()
    for (let i = 0; i < TOTAL; i++) {
      state = solve(state, { next: i !== TOTAL - 1 })
      if (!state.progress.currentSeries) state = reducer(state, { type: 'start', seed: i })
    }
    // Sof a închis browserul pe panoul „Corect” al ultimului exercițiu.
    const reopened = initialState(state.progress)
    expect(reopened.screen).toBe('continue')
    const resumed = reducer(reopened, { type: 'start', seed: 500 })
    expect(resumed.screen).toBe('exercises')
    expect(resumed.progress.currentSeries).toBe(state.progress.currentSeries)
    // Și dacă alege alt capitol, tot seria deschisă se termină.
    const otherTopic = reducer(reopened, { type: 'chooseTopic', chapterId: 'g2.to100', seed: 500 })
    expect(otherTopic.screen).toBe('exercises')
    expect(otherTopic.progress.currentSeries).toBe(state.progress.currentSeries)
    const finished = reducer(resumed, { type: 'session', action: { type: 'next' } })
    expect(finished.screen).toBe('houseDone')
    expect(house(finished).completed).toBe(1)
  })

  it('„Începe casa de la zero” în mijlocul casei: șterge casa și seria în curs, păstrează skill-urile', () => {
    let state = complete()
    // Două serii terminate și 3 exerciții din a treia.
    for (let i = 0; i < 2 * SERIES + 3; i++) {
      state = solve(state)
      if (!state.progress.currentSeries) state = reducer(state, { type: 'start', seed: i })
    }
    expect(house(state).exercisesDone).toBe(2 * SERIES + 3)
    expect(state.progress.currentSeries.index).toBe(3)
    const skills = state.progress.skills
    const restarted = reducer({ ...state, screen: 'continue' }, { type: 'rebuildSet' })
    expect(house(restarted)).toMatchObject({ exercisesDone: 0, built: 0, seriesDone: 0, surprises: [], completed: 0 })
    expect(restarted.progress.currentSeries).toBeNull()
    expect(restarted.progress.skills).toBe(skills)
    expect(reducer(restarted, { type: 'start', seed: 9 }).progress.currentSeries.index).toBe(0)
  })

  it('„Construiește-o din nou”: casa de la zero, rămân skill-urile și numărul de case terminate', () => {
    let state = complete()
    for (let i = 0; i < TOTAL; i++) {
      state = solve(state)
      if (!state.progress.currentSeries) state = reducer(state, { type: 'start', seed: i })
    }
    const skills = state.progress.skills
    const rebuilt = reducer({ ...state, screen: 'continue' }, { type: 'rebuildSet' })
    expect(house(rebuilt)).toMatchObject({ exercisesDone: 0, built: 0, seriesDone: 0, surprises: [], completed: 1 })
    expect(house(rebuilt).stats).toEqual({ solved: 0, firstTry: 0, activeMs: 0 })
    expect(rebuilt.progress.skills).toBe(skills)
    const again = reducer(rebuilt, { type: 'start', seed: 123 })
    expect(again.screen).toBe('exercises')
    expect(again.progress.currentSeries.index).toBe(0)
  })

  it('progresul vechi fără statistici primește valorile implicite', () => {
    const old = complete()
    const sets = { 31153: { exercisesDone: 5, built: 5, seriesDone: 0, surprises: [] } }
    const state = { ...old, progress: { ...old.progress, sets } }
    expect(house(state)).toMatchObject({ completed: 0, stats: { solved: 0, firstTry: 0, activeMs: 0 } })
  })

  it('o surpriză se salvează o singură dată, și la progres vechi fără listă de surprize', () => {
    const old = complete()
    const sets = { 31153: { exercisesDone: 0, built: 0, seriesDone: 0 } }
    let state = { ...old, progress: { ...old.progress, sets } }
    for (let i = 0; i < SERIES; i++) state = solve(state)
    expect(house(state).surprises).toEqual(['woman'])
  })

  it('pașii și piesele modelului, aflate din 3D, se țin minte în stare', () => {
    const loaded = { type: 'modelLoaded', setId: '31153', steps: 266, pieces: 900 }
    const state = reducer(complete(), loaded)
    expect(state.models).toEqual({ 31153: { steps: 266, pieces: 900 } })
    expect(reducer(state, loaded)).toBe(state)
  })

  it('timpul de lucru pornește de la începutul seriei', () => {
    const started = run(
      fresh(),
      { type: 'chooseGrade', grade: 2 },
      { type: 'chooseSet', setId: '31153' },
      { type: 'chooseTopic', chapterId: 'g2.to1000', seed: 1000 },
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
    const c = reducer(b, { type: 'chooseTopic', chapterId: 'g2.to1000' })
    expect(c.screen).toBe('exercises')
    expect(c.progress.selection).toEqual({ grade: 2, setId: '31153', chapterId: 'g2.to1000' })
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
    const changed = run(complete(), { type: 'goTo', screen: 'topic' }, { type: 'chooseTopic', chapterId: 'g2.to100' })
    expect(changed.progress.selection).toEqual({ grade: 2, setId: '31153', chapterId: 'g2.to100' })
  })

  it('sunetul se poate opri și porni', () => {
    const off = reducer(fresh(), { type: 'toggleSound' })
    expect(off.progress.settings.sound).toBe(false)
    expect(reducer(off, { type: 'toggleSound' }).progress.settings.sound).toBe(true)
  })

  it('panoul părinților se deschide de pe Clasa și de pe Continuă, iar „Înapoi” duce înapoi acolo', () => {
    const fromGrade = reducer(fresh(), { type: 'openParents' })
    expect(fromGrade.screen).toBe('parents')
    expect(reducer(fromGrade, { type: 'back' }).screen).toBe('grade')

    const fromContinue = reducer(initialState(complete().progress), { type: 'openParents' })
    expect(reducer(fromContinue, { type: 'back' })).toMatchObject({ screen: 'continue', parentsFrom: null })
    expect(reducer(fromContinue, { type: 'openParents' })).toBe(fromContinue)
  })

  it('din diplomă, „Înapoi” duce la casa terminată', () => {
    const diploma = reducer(fresh(), { type: 'goTo', screen: 'diploma' })
    expect(diploma.screen).toBe('diploma')
    expect(reducer(diploma, { type: 'back' }).screen).toBe('houseDone')
  })

  it('de pe Continuă, „Înapoi” duce la alegerea clasei', () => {
    const atContinue = initialState(complete().progress)
    expect(atContinue.screen).toBe('continue')
    expect(reducer(atContinue, { type: 'back' }).screen).toBe('grade')
  })

  it('resetarea statisticilor șterge scorurile și greșelile, dar nu casa', () => {
    const played = answerWrong(solve(solve(complete())))
    expect(Object.keys(played.progress.skills).length).toBeGreaterThan(0)
    expect(Object.keys(played.progress.mistakes).length).toBeGreaterThan(0)
    const reset = reducer(played, { type: 'resetAnalytics' })
    expect(reset.progress.skills).toEqual({})
    expect(reset.progress.mistakes).toEqual({})
    expect(reset.progress.days).toEqual({})
    expect(reset.progress.sets).toEqual(played.progress.sets)
    expect(reset.progress.currentSeries).toEqual(played.progress.currentSeries)
    expect(reset.screen).toBe(played.screen)
  })

  it('limba se poate schimba doar în română sau engleză', () => {
    const english = reducer(fresh(), { type: 'setLanguage', language: 'en' })
    expect(english.progress.settings.language).toBe('en')
    expect(reducer(english, { type: 'setLanguage', language: 'ro' }).progress.settings.language).toBe('ro')
    expect(reducer(english, { type: 'setLanguage', language: 'fr' })).toBe(english)
  })

  it('ignoră acțiuni și ecrane necunoscute', () => {
    const state = fresh()
    expect(reducer(state, { type: 'nimic' })).toBe(state)
    expect(reducer(state, { type: 'goTo', screen: 'nimic' })).toBe(state)
  })
})

describe('istoricul pe zile', () => {
  const local = (d, h, min = 0) => new Date(2026, 11, d, h, min).getTime()
  // Rezolvă corect exercițiul curent, cu toate acțiunile la momentul `at`.
  function solveAt(state, at) {
    const ex = currentExercise(state.progress.currentSeries)
    const answer =
      ex.answer.kind === 'number'
        ? [...String(ex.answer.value)].map((digit) => ({ type: 'type', digit, at }))
        : [{ type: 'choose', index: ex.answer.correct, at }]
    const actions = [...answer, { type: 'check', at }, { type: 'next', at }]
    return run(state, ...actions.map((action) => ({ type: 'session', action })))
  }

  it('un exercițiu rezolvat din prima intră la ziua lui, cu timpul de lucru', () => {
    const at = local(5, 10)
    const state = solveAt(complete(), at)
    const day = state.progress.days[dayKey(at)]
    expect(day).toMatchObject({ solved: 1, firstTry: 1 })
    expect(day.activeMs).toBeGreaterThan(0)
    expect(Object.keys(state.progress.days)).toEqual([dayKey(at)])
  })

  it('după o greșeală, exercițiul se numără, dar nu din prima', () => {
    const at = local(5, 10)
    const state = solveAt(answerWrong(complete(), at), at + 3000)
    expect(state.progress.days[dayKey(at)]).toMatchObject({ solved: 1, firstTry: 0 })
  })

  it('exercițiile de după miezul nopții intră în ziua următoare', () => {
    const state = solveAt(solveAt(complete(), local(5, 23, 59)), local(6, 0, 1))
    expect(state.progress.days[dayKey(local(5, 12))]).toMatchObject({ solved: 1 })
    expect(state.progress.days[dayKey(local(6, 12))]).toMatchObject({ solved: 1, firstTry: 1, activeMs: 2 * 60 * 1000 })
  })

  it('exercițiile sărite cu tasta „=” nu intră, nici cu timpul lor', () => {
    const skipped = run(complete(), ...[1, 2, 3].map((i) => ({ type: 'session', action: { type: 'skip', at: local(5, 10, i) } })))
    expect(house(skipped).exercisesDone).toBe(3)
    expect(skipped.progress.days).toEqual({})
  })

  it('acțiunile fără moment (date vechi) nu scriu nimic în istoric', () => {
    expect(solve(complete()).progress.days).toEqual({})
  })
})

describe('capitolele comasate (05.12.2026)', () => {
  // Progresul salvat înainte de comasare: capitolul 4 (adunare și scădere până la 1000), cu o serie
  // începută la exercițiul 6, în mijlocul unui răspuns.
  const oldProgress = () => {
    const progress = complete().progress
    return {
      ...progress,
      selection: { ...progress.selection, chapterId: 'g2.ch4' },
      currentSeries: { ...progress.currentSeries, chapterId: 'g2.ch4', index: 5, combo: 3, input: '12', phase: 'wrong', attempts: 1 },
    }
  }

  it('un id vechi trece pe capitolul nou; seria își păstrează locul, exercițiul curent pornește curat', () => {
    const state = initialState(oldProgress())
    expect(state.screen).toBe('continue')
    expect(state.progress.selection.chapterId).toBe('g2.to1000')
    expect(state.progress.currentSeries).toMatchObject({
      chapterId: 'g2.to1000',
      index: 5,
      combo: 3,
      digits: null,
      phase: 'answering',
      attempts: 0,
    })
    expect(state.progress.currentSeries).not.toHaveProperty('input')
  })

  it('toate cele 5 capitole vechi au un capitol nou', () => {
    for (const [old, now] of [
      ['g2.ch1', 'g2.to100'],
      ['g2.ch2', 'g2.to100'],
      ['g2.ch3', 'g2.to1000'],
      ['g2.ch5', 'g2.borrow'],
    ]) {
      const progress = complete().progress
      const state = initialState({ ...progress, selection: { ...progress.selection, chapterId: old }, currentSeries: null })
      expect(state.progress.selection.chapterId).toBe(now)
      expect(state.screen).toBe('continue')
    }
  })

  it('progresul cu id-urile noi nu se schimbă', () => {
    const progress = complete().progress
    expect(initialState(progress).progress).toBe(progress)
  })
})

describe('casa mai scurtă (06.12.2026): progresul numărat cu serii de 20', () => {
  // Progresul salvat înainte: casa de 80, serii de 20, fără `seriesLength` la set și fără `count` la serie.
  const legacy = (house, series = null) => {
    const progress = complete().progress
    const result = (i) => ({ id: `x#${i}`, skillId: 'math.g2.add100.carry', attempts: 1, firstTry: true, usedHint: false })
    const currentSeries = series && {
      ...progress.currentSeries,
      count: undefined,
      index: series,
      results: Array.from({ length: series }, (_, i) => result(i)),
      digits: ['1', null],
      phase: 'answering',
    }
    return {
      ...progress,
      sets: { 31153: { stats: { solved: 0, firstTry: 0, activeMs: 0 }, surprises: [], ...house } },
      currentSeries,
    }
  }

  it('40 din 80 (2 serii terminate) → 16 din 32; surprizele și seriile rămân', () => {
    const old = legacy({ exercisesDone: 40, built: 40, seriesDone: 2, surprises: ['woman', 'parrot'] })
    const state = initialState({ ...old, currentSeries: null })
    expect(house(state)).toMatchObject({ exercisesDone: 2 * SERIES, built: 2 * SERIES, seriesDone: 2, surprises: ['woman', 'parrot'] })
    expect(house(state).seriesLength).toBe(SERIES)
  })

  it('50 din 80, cu seria a treia începută (10 din 20) → 20 din 32 și seria la 4 din 8', () => {
    const state = initialState(legacy({ exercisesDone: 50, built: 45, seriesDone: 2, surprises: ['woman', 'parrot'] }, 10))
    expect(house(state)).toMatchObject({ exercisesDone: 20, built: 18, seriesDone: 2 })
    expect(state.progress.currentSeries).toMatchObject({ count: SERIES, index: 4, digits: null })
    expect(state.progress.currentSeries.results).toHaveLength(4)
    expect(state.screen).toBe('continue')
    // Seria continuă: după încă 4 exerciții se termină, cu surpriza a treia (bărbatul).
    let s = reducer(state, { type: 'start', seed: 7 })
    for (let i = 0; i < SERIES - 4; i++) s = solve(s)
    expect(s.screen).toBe('surprise')
    expect(house(s)).toMatchObject({ exercisesDone: 3 * SERIES, seriesDone: 3, surprises: ['woman', 'parrot', 'man'] })
  })

  it('casa terminată (80 din 80) rămâne terminată, cu 32 din 32', () => {
    const state = initialState({
      ...legacy({ exercisesDone: 80, built: 80, seriesDone: 4, surprises: ['woman', 'parrot', 'man'], completed: 1 }),
      currentSeries: null,
    })
    expect(house(state)).toMatchObject({ exercisesDone: TOTAL, built: TOTAL, completed: 1 })
  })

  it('o casă abia începută, cu seria la 3 din 20 → 1 din 8', () => {
    const state = initialState(legacy({ exercisesDone: 3, built: 0, seriesDone: 0 }, 3))
    expect(house(state)).toMatchObject({ exercisesDone: 1, built: 0 })
    expect(state.progress.currentSeries).toMatchObject({ count: SERIES, index: 1 })
  })

  it('progresul numărat deja cu seriile de acum nu se schimbă', () => {
    const progress = solve(solve(complete())).progress
    expect(house({ progress }).seriesLength).toBe(SERIES)
    expect(initialState(progress).progress).toBe(progress)
  })
})
