// ② Alege setul de construit. Casa modernă disponibilă, celelalte „în curând”.
import { SETS } from '../catalog/catalog.js'
import PickCard from '../components/PickCard.jsx'
import SetSilhouette from '../components/SetSilhouette.jsx'
import TopBar from '../components/TopBar.jsx'
import { t } from '../i18n/index.js'
import { setProgressOf } from '../storage/progress.js'
import './Screen.css'

export default function SetScreen({ state, dispatch }) {
  return (
    <main className="screen">
      <TopBar
        title={t('screen.set.title')}
        onBack={() => dispatch({ type: 'back' })}
        soundOn={state.progress.settings.sound}
        onToggleSound={() => dispatch({ type: 'toggleSound' })}
      />
      <div className="card-grid">
        {SETS.map((set) => {
          const done = set.available ? setProgressOf(state.progress, set.id).exercisesDone : 0
          const progressText = done >= set.exercises ? t('set.done') : t('set.progress', { done, total: set.exercises })
          return (
            <PickCard
              key={set.id}
              locked={!set.available}
              media={
                set.available ? (
                  <img className="set-image" src={set.image} alt="" />
                ) : (
                  <SetSilhouette shape={set.silhouette} />
                )
              }
              title={t(`set.${set.id}`)}
              footer={set.available ? progressText : null}
              onClick={() => dispatch({ type: 'chooseSet', setId: set.id })}
            />
          )
        })}
      </div>
    </main>
  )
}
