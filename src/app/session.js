// O serie de exerciții în desfășurare. Reducer pur, salvat în progres ca `currentSeries`,
// ca seria să se poată relua exact de unde a rămas.
//
// Reguli (docs/design/flow.md):
// - prima greșeală → primul pas din indiciu; de la a doua → toți pașii;
// - nu treci mai departe până nu răspunzi corect;
// - „N la rând” crește doar la răspunsuri corecte din prima, fără indiciu.
//
// Timpul de lucru (`activeMs`): acțiunile vin cu `at` (ms), iar reducerul adună timpul dintre ele.
// O pauză lungă (Sof a plecat, a închis laptopul) contează cel mult IDLE_CAP_MS.
import { checkAnswer } from '../exercises/check.js'
import { buildSeries } from '../exercises/series.js'

const MAX_DIGITS = 4
export const IDLE_CAP_MS = 2 * 60 * 1000

// Exercițiile seriei se reconstruiesc din seed (nu se salvează); le ținem minte.
const seriesCache = new Map()
export function seriesExercises({ seed, chapterId }) {
  const key = `${seed}|${chapterId}`
  if (!seriesCache.has(key)) seriesCache.set(key, buildSeries({ seed, chapterId }))
  return seriesCache.get(key)
}

export const currentExercise = (session) => seriesExercises(session)[session.index]

const freshExercise = { input: '', choice: null, attempts: 0, hintsShown: 0, usedHint: false, phase: 'answering' }

// Aceeași serie, același loc, dar exercițiul curent pornește de la zero (ex. după migrarea capitolului).
export const restartExercise = (session) => ({ ...session, ...freshExercise })

export function newSession({ seed, chapterId, setId, at = null }) {
  return { seed: String(seed), chapterId, setId, index: 0, combo: 0, results: [], activeMs: 0, lastAt: at, ...freshExercise }
}

export const hasAnswer = (session) =>
  currentExercise(session).answer.kind === 'number' ? session.input.length > 0 : session.choice !== null

export function sessionReducer(session, action) {
  const after = exerciseReducer(session, action)
  if (after === session || typeof action.at !== 'number') return after
  // Seriile salvate înainte de cronometru nu au `activeMs`; pornesc de la 0.
  const gap = session.lastAt == null ? 0 : Math.min(Math.max(action.at - session.lastAt, 0), IDLE_CAP_MS)
  return { ...after, activeMs: (session.activeMs ?? 0) + gap, lastAt: action.at }
}

function exerciseReducer(session, action) {
  const exercise = currentExercise(session)
  const isNumber = exercise.answer.kind === 'number'

  switch (action.type) {
    case 'type': {
      if (!isNumber || !/^\d$/.test(action.digit)) return session
      // După o greșeală, o cifră nouă pornește direct o încercare nouă.
      if (session.phase === 'wrong') return { ...session, phase: 'answering', input: action.digit }
      if (session.phase !== 'answering' || session.input.length >= MAX_DIGITS) return session
      return { ...session, input: session.input + action.digit }
    }

    case 'erase':
      return session.phase === 'answering' ? { ...session, input: session.input.slice(0, -1) } : session

    case 'choose': {
      const valid = !isNumber && action.index >= 0 && action.index < exercise.answer.options.length
      if (!valid || !['answering', 'wrong'].includes(session.phase)) return session
      return { ...session, phase: 'answering', choice: action.index }
    }

    case 'hint': {
      if (!['answering', 'wrong'].includes(session.phase)) return session
      return { ...session, hintsShown: Math.min(exercise.hint.length, session.hintsShown + 1), usedHint: true }
    }

    case 'check': {
      if (session.phase !== 'answering' || !hasAnswer(session)) return session
      const attempts = session.attempts + 1
      const correct = checkAnswer(exercise, isNumber ? session.input : session.choice)
      if (correct) {
        const firstTry = attempts === 1 && !session.usedHint
        const result = { id: exercise.id, skillId: exercise.skillId, attempts, firstTry, usedHint: session.usedHint }
        return {
          ...session,
          phase: 'correct',
          attempts,
          combo: firstTry ? session.combo + 1 : 0,
          results: [...session.results, result],
        }
      }
      const hintsShown = attempts === 1 ? Math.max(session.hintsShown, 1) : exercise.hint.length
      return { ...session, phase: 'wrong', attempts, combo: 0, hintsShown }
    }

    case 'retry':
      return session.phase === 'wrong' ? { ...session, phase: 'answering', input: '', choice: null } : session

    // Modul de test (tasta „=”): exercițiul se socotește rezolvat (marcat `skipped`, nu „din prima”)
    // și seria trece direct la următorul. Dacă e deja rezolvat, doar trece mai departe.
    case 'skip': {
      if (session.phase === 'correct') return exerciseReducer(session, { type: 'next' })
      if (!['answering', 'wrong'].includes(session.phase)) return session
      const result = {
        id: exercise.id,
        skillId: exercise.skillId,
        attempts: session.attempts,
        firstTry: false,
        usedHint: session.usedHint,
        skipped: true,
      }
      const solved = { ...session, phase: 'correct', combo: 0, results: [...session.results, result] }
      return exerciseReducer(solved, { type: 'next' })
    }

    case 'next': {
      if (session.phase !== 'correct') return session
      const index = session.index + 1
      if (index >= seriesExercises(session).length) return { ...session, phase: 'done' }
      return { ...session, index, ...freshExercise }
    }

    default:
      return session
  }
}
