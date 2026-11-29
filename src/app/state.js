// Starea aplicației: progresul salvat + ecranul curent. Reducer pur, ușor de testat.
import { getSet, getTopic, isAvailableGrade } from '../catalog/catalog.js'
import { setProgressOf } from '../storage/progress.js'
import { newSession, sessionReducer } from './session.js'

export const SCREENS = ['grade', 'set', 'topic', 'continue', 'exercises', 'seriesDone']

// Unde duce „Înapoi” de pe fiecare ecran.
const BACK = { set: 'grade', topic: 'set', exercises: 'continue', seriesDone: 'continue' }

export function hasCompleteSelection({ selection }) {
  return (
    isAvailableGrade(selection.grade) &&
    Boolean(getSet(selection.setId)?.available) &&
    Boolean(getTopic(selection.chapterId)?.available)
  )
}

// O serie salvată pentru un set sau capitol care nu (mai) există se aruncă.
function validSeries(series) {
  return Boolean(series && getSet(series.setId)?.available && getTopic(series.chapterId)?.available)
}

export function initialState(progress) {
  const cleaned = validSeries(progress.currentSeries) ? progress : { ...progress, currentSeries: null }
  return { progress: cleaned, screen: hasCompleteSelection(cleaned) ? 'continue' : 'grade', lastSeries: null }
}

const withSelection = (state, change, screen) => ({
  ...state,
  screen,
  progress: { ...state.progress, selection: { ...state.progress.selection, ...change } },
})

// Seria curentă se păstrează dacă e pentru același set și capitol; altfel începe una nouă.
function ensureSeries(progress, seed) {
  const { setId, chapterId } = progress.selection
  const current = progress.currentSeries
  if (current && current.setId === setId && current.chapterId === chapterId) return progress
  return { ...progress, currentSeries: newSession({ seed, chapterId, setId }) }
}

function updateSet(progress, setId, change) {
  const current = setProgressOf(progress, setId)
  return { ...progress, sets: { ...progress.sets, [setId]: { ...current, ...change(current) } } }
}

function recordSkill(skills, result) {
  const s = skills[result.skillId] ?? { attempts: 0, solved: 0, firstTry: 0, hinted: 0 }
  return {
    ...skills,
    [result.skillId]: {
      attempts: s.attempts + result.attempts,
      solved: s.solved + 1,
      firstTry: s.firstTry + (result.firstTry ? 1 : 0),
      hinted: s.hinted + (result.usedHint ? 1 : 0),
    },
  }
}

// O acțiune din serie: actualizează seria și, la nevoie, progresul setului și statisticile.
function applySession(state, sessionAction) {
  const before = state.progress.currentSeries
  if (!before) return state
  const after = sessionReducer(before, sessionAction)
  if (after === before) return state

  let progress = { ...state.progress, currentSeries: after }
  if (before.phase !== 'correct' && after.phase === 'correct') {
    const total = getSet(after.setId).exercises
    progress = updateSet(progress, after.setId, (p) => ({ exercisesDone: Math.min(total, p.exercisesDone + 1) }))
    progress = { ...progress, skills: recordSkill(progress.skills, after.results.at(-1)) }
  }
  if (after.phase === 'done') {
    // Piesele rămase în cutie se pun automat la finalul seriei.
    progress = updateSet(progress, after.setId, (p) => ({ seriesDone: p.seriesDone + 1, built: p.exercisesDone }))
    return { ...state, progress: { ...progress, currentSeries: null }, screen: 'seriesDone', lastSeries: after }
  }
  return { ...state, progress }
}

export function reducer(state, action) {
  switch (action.type) {
    case 'chooseGrade':
      return isAvailableGrade(action.grade) ? withSelection(state, { grade: action.grade }, 'set') : state

    case 'chooseSet':
      return getSet(action.setId)?.available ? withSelection(state, { setId: action.setId }, 'topic') : state

    case 'chooseTopic': {
      if (!getTopic(action.chapterId)?.available) return state
      const next = withSelection(state, { chapterId: action.chapterId }, 'exercises')
      return { ...next, progress: ensureSeries(next.progress, action.seed) }
    }

    case 'start':
      return hasCompleteSelection(state.progress)
        ? { ...state, screen: 'exercises', progress: ensureSeries(state.progress, action.seed) }
        : state

    case 'session':
      return applySession(state, action.action)

    case 'build': {
      const { setId } = state.progress.selection
      const current = setProgressOf(state.progress, setId)
      if (current.built >= current.exercisesDone) return state
      return { ...state, progress: updateSet(state.progress, setId, (p) => ({ built: p.exercisesDone })) }
    }

    case 'goTo':
      return SCREENS.includes(action.screen) ? { ...state, screen: action.screen } : state

    case 'back': {
      let target = BACK[state.screen]
      if (target === 'continue' && !hasCompleteSelection(state.progress)) target = 'topic'
      return target ? { ...state, screen: target } : state
    }

    case 'toggleSound': {
      const settings = state.progress.settings
      return { ...state, progress: { ...state.progress, settings: { ...settings, sound: !settings.sound } } }
    }

    default:
      return state
  }
}
