// Starea aplicației: progresul salvat + ecranul curent. Reducer pur, ușor de testat.
import { getSet, getTopic, isAvailableGrade } from '../catalog/catalog.js'

export const SCREENS = ['grade', 'set', 'topic', 'continue', 'exercises']

// Unde duce „Înapoi” de pe fiecare ecran.
const BACK = { set: 'grade', topic: 'set', exercises: 'continue' }

export function hasCompleteSelection({ selection }) {
  return (
    isAvailableGrade(selection.grade) &&
    Boolean(getSet(selection.setId)?.available) &&
    Boolean(getTopic(selection.chapterId)?.available)
  )
}

export function initialState(progress) {
  return { progress, screen: hasCompleteSelection(progress) ? 'continue' : 'grade' }
}

const withSelection = (state, change, screen) => ({
  ...state,
  screen,
  progress: { ...state.progress, selection: { ...state.progress.selection, ...change } },
})

export function reducer(state, action) {
  switch (action.type) {
    case 'chooseGrade':
      return isAvailableGrade(action.grade) ? withSelection(state, { grade: action.grade }, 'set') : state

    case 'chooseSet':
      return getSet(action.setId)?.available ? withSelection(state, { setId: action.setId }, 'topic') : state

    case 'chooseTopic':
      return getTopic(action.chapterId)?.available
        ? withSelection(state, { chapterId: action.chapterId }, 'exercises')
        : state

    case 'start':
      return hasCompleteSelection(state.progress) ? { ...state, screen: 'exercises' } : state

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
