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

export const IDLE_CAP_MS = 2 * 60 * 1000

// Exercițiile seriei se reconstruiesc din seed, capitol și lungime (nu se salvează); le ținem minte.
// O serie salvată înainte să existe `count` avea 20 de exerciții.
export const LEGACY_SERIES_LENGTH = 20
const seriesCache = new Map()
export function seriesExercises({ seed, chapterId, count = LEGACY_SERIES_LENGTH }) {
  const key = `${seed}|${chapterId}|${count}`
  if (!seriesCache.has(key)) seriesCache.set(key, buildSeries({ seed, chapterId, count }))
  return seriesCache.get(key)
}

export const currentExercise = (session) => seriesExercises(session)[session.index]

// Răspunsul cu numere se scrie în căsuțe, câte una pentru fiecare cifră a răspunsului (S, Z, U).
// `digits`: cifra din fiecare căsuță (null = goală); `cursor`: căsuța activă; `direction`: +1 când
// scrie spre dreapta (de la sute), −1 spre stânga (de la unități). null = valorile de pornire.
const freshAnswer = { digits: null, cursor: null, direction: 1 }
const freshExercise = { ...freshAnswer, choice: null, attempts: 0, hintsShown: 0, usedHint: false, phase: 'answering' }

// Aceeași serie, același loc, dar exercițiul curent pornește de la zero (ex. după migrarea capitolului).
// Câmpul vechi `input` (răspunsul scris înainte de căsuțe) dispare.
export const restartExercise = ({ input: _legacy, ...session }) => ({ ...session, ...freshExercise })

export function newSession({ seed, chapterId, setId, count, at = null }) {
  return { seed: String(seed), chapterId, setId, count, index: 0, combo: 0, results: [], activeMs: 0, lastAt: at, ...freshExercise }
}

const startCursor = (count, direction) => (direction < 0 ? count - 1 : 0)
const clamp = (index, count) => Math.min(Math.max(index, 0), count - 1)

// Căsuțele exercițiului curent, cu valorile de pornire completate. O serie salvată de o versiune mai
// veche (cu `input` în loc de căsuțe) pornește exercițiul curent cu căsuțele goale.
export function answerBoxes(session) {
  const count = String(currentExercise(session).answer.value).length
  const digits = Array.isArray(session.digits) && session.digits.length === count ? session.digits : Array(count).fill(null)
  const direction = session.direction === -1 ? -1 : 1
  const valid = Number.isInteger(session.cursor) && session.cursor >= 0 && session.cursor < count
  return { digits, cursor: valid ? session.cursor : startCursor(count, direction), direction }
}

// Răspunsul scris: cifrele din căsuțe, lipite.
export const typedAnswer = (session) => answerBoxes(session).digits.join('')

export const hasAnswer = (session) =>
  currentExercise(session).answer.kind === 'number'
    ? answerBoxes(session).digits.every((digit) => digit !== null)
    : session.choice !== null

// Căsuțele golite pentru o încercare nouă: direcția rămâne, căsuța activă revine la capătul ei.
function emptyBoxes(session) {
  const { digits, direction } = answerBoxes(session)
  return { digits: digits.map(() => null), cursor: startCursor(digits.length, direction), direction }
}

// Apăsare pe o căsuță: cea din dreapta (unitățile) → scrie spre stânga; cea din stânga → spre dreapta;
// una din mijloc → aceeași direcție ca până acum.
function selectBox(boxes, index) {
  const count = boxes.digits.length
  let { direction } = boxes
  if (index === 0) direction = 1
  else if (index === count - 1) direction = -1
  return { ...boxes, cursor: index, direction }
}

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
      const start = session.phase === 'wrong' ? { ...session, ...emptyBoxes(session), phase: 'answering' } : session
      if (start.phase !== 'answering') return session
      const { digits, cursor, direction } = answerBoxes(start)
      const written = digits.map((digit, i) => (i === cursor ? action.digit : digit))
      // Căsuța activă trece la următoarea; la capăt rămâne pe loc (o cifră nouă o înlocuiește).
      return { ...start, digits: written, cursor: clamp(cursor + direction, digits.length), direction }
    }

    case 'erase': {
      if (!isNumber || session.phase !== 'answering') return session
      const { digits, cursor, direction } = answerBoxes(session)
      // Golește căsuța activă; dacă e deja goală, se întoarce o căsuță și o golește pe aceea.
      const target = digits[cursor] !== null ? cursor : clamp(cursor - direction, digits.length)
      return { ...session, digits: digits.map((digit, i) => (i === target ? null : digit)), cursor: target, direction }
    }

    case 'select':
    case 'move': {
      if (!isNumber || !['answering', 'wrong'].includes(session.phase)) return session
      // Pe o încercare greșită, alegerea unei căsuțe pornește o încercare nouă, cu căsuțele goale.
      const base = session.phase === 'wrong' ? { ...session, ...emptyBoxes(session), phase: 'answering' } : session
      const boxes = answerBoxes(base)
      const index = action.type === 'select' ? action.index : clamp(boxes.cursor + action.delta, boxes.digits.length)
      if (!Number.isInteger(index) || index < 0 || index >= boxes.digits.length) return session
      return { ...base, ...selectBox(boxes, index) }
    }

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
      const correct = checkAnswer(exercise, isNumber ? typedAnswer(session) : session.choice)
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
      if (session.phase !== 'wrong') return session
      return { ...session, ...(isNumber ? emptyBoxes(session) : {}), phase: 'answering', choice: null }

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
