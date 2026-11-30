// Aplicația: starea (progres + ecran curent) și ecranul afișat.
import { lazy, Suspense, useEffect, useReducer, useState } from 'react'
import { initialState, reducer } from './app/state.js'
import { detectLanguage, setLanguage } from './i18n/index.js'
import ContinueScreen from './screens/ContinueScreen.jsx'
import DiplomaScreen from './screens/DiplomaScreen.jsx'
import ExerciseScreen from './screens/ExerciseScreen.jsx'
import GradeScreen from './screens/GradeScreen.jsx'
import HouseDoneScreen from './screens/HouseDoneScreen.jsx'
import ParentsScreen from './screens/ParentsScreen.jsx'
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
  diploma: DiplomaScreen,
  parents: ParentsScreen,
}

export default function App() {
  const hash = useHash()
  const [state, dispatch] = useReducer(reducer, undefined, () => initialState(loadProgress()))

  // Limba aleasă sau, până alege cineva, limba browserului. Se pune înainte de desenare, ca ecranul
  // să apară direct în limba bună (setLanguage doar ține minte limba, deci poate rula oricând).
  const language = state.progress.settings.language ?? detectLanguage(navigator.languages)
  setLanguage(language)

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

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
  return <Screen state={state} dispatch={dispatch} />
}
