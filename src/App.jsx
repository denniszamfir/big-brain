// Aplicația: starea (progres + ecran curent) și ecranul afișat.
import { useEffect, useReducer } from 'react'
import { initialState, reducer } from './app/state.js'
import ContinueScreen from './screens/ContinueScreen.jsx'
import ExercisesPlaceholder from './screens/ExercisesPlaceholder.jsx'
import GradeScreen from './screens/GradeScreen.jsx'
import SetScreen from './screens/SetScreen.jsx'
import TopicScreen from './screens/TopicScreen.jsx'
import { loadProgress, saveProgress } from './storage/progress.js'

const SCREEN_COMPONENTS = {
  grade: GradeScreen,
  set: SetScreen,
  topic: TopicScreen,
  continue: ContinueScreen,
  exercises: ExercisesPlaceholder,
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, () => initialState(loadProgress()))

  // Salvăm progresul la fiecare schimbare.
  useEffect(() => {
    saveProgress(state.progress)
  }, [state.progress])

  // La schimbarea ecranului, pagina pornește de sus.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [state.screen])

  const Screen = SCREEN_COMPONENTS[state.screen]
  return <Screen state={state} dispatch={dispatch} />
}
