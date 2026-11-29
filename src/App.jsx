// Aplicația: starea (progres + ecran curent) și ecranul afișat.
import { lazy, Suspense, useEffect, useReducer, useState } from 'react'
import { initialState, reducer } from './app/state.js'
import { syncTestMode } from './app/testMode.js'
import ContinueScreen from './screens/ContinueScreen.jsx'
import ExerciseScreen from './screens/ExerciseScreen.jsx'
import GradeScreen from './screens/GradeScreen.jsx'
import HouseDoneScreen from './screens/HouseDoneScreen.jsx'
import SeriesSummaryScreen from './screens/SeriesSummaryScreen.jsx'
import SetScreen from './screens/SetScreen.jsx'
import SurpriseScreen from './screens/SurpriseScreen.jsx'
import TopicScreen from './screens/TopicScreen.jsx'
import { setSoundEnabled } from './sound/sounds.js'
import { loadProgress, saveProgress } from './storage/progress.js'

// Pagina de spike (#spike) se încarcă separat, ca three.js să nu încetinească restul aplicației.
const LDrawSpike = lazy(() => import('./spike/LDrawSpike.jsx'))

function useHash() {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const onChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return hash
}

const SCREEN_COMPONENTS = {
  grade: GradeScreen,
  set: SetScreen,
  topic: TopicScreen,
  continue: ContinueScreen,
  exercises: ExerciseScreen,
  surprise: SurpriseScreen,
  seriesSummary: SeriesSummaryScreen,
  houseDone: HouseDoneScreen,
}

// Citește #test / #test-off din adresă (vezi app/testMode.js) și șterge comanda din bara de
// adrese, ca link-ul să arate normal după aceea.
function applyTestHash() {
  const { on, handled } = syncTestMode(window.location.hash)
  if (handled) window.history.replaceState(null, '', window.location.pathname + window.location.search)
  return on
}

function useTestMode() {
  const [on, setOn] = useState(applyTestHash)
  useEffect(() => {
    const onChange = () => setOn(applyTestHash())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return on
}

export default function App() {
  const hash = useHash()
  const testMode = useTestMode()
  const [state, dispatch] = useReducer(reducer, undefined, () => initialState(loadProgress()))

  // Salvăm progresul la fiecare schimbare.
  useEffect(() => {
    saveProgress(state.progress)
  }, [state.progress])

  // Butonul de sunet pornește/oprește toate sunetele.
  useEffect(() => {
    setSoundEnabled(state.progress.settings.sound)
  }, [state.progress.settings.sound])

  // La schimbarea ecranului, pagina pornește de sus.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [state.screen])

  if (hash === '#spike') {
    return (
      <Suspense fallback={null}>
        <LDrawSpike />
      </Suspense>
    )
  }

  const Screen = SCREEN_COMPONENTS[state.screen]
  return <Screen state={state} dispatch={dispatch} testMode={testMode} />
}
