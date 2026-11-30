// ① Alege clasa. Doar clasa a II-a e disponibilă.
import { GRADES } from '../catalog/catalog.js'
import PickCard from '../components/PickCard.jsx'
import TopBar from '../components/TopBar.jsx'
import { t } from '../i18n/index.js'
import './Screen.css'

export default function GradeScreen({ state, dispatch }) {
  return (
    <main className="screen">
      <TopBar
        title={t('screen.grade.title')}
        soundOn={state.progress.settings.sound}
        onToggleSound={() => dispatch({ type: 'toggleSound' })}
      />
      <div className="card-grid">
        {GRADES.map((grade) => (
          <PickCard
            key={grade.id}
            locked={!grade.available}
            media={<span className="number-brick">{grade.id}</span>}
            title={t(`grade.${grade.id}`)}
            subtitle={grade.available ? t(`grade.${grade.id}.subtitle`) : null}
            onClick={() => dispatch({ type: 'chooseGrade', grade: grade.id })}
          />
        ))}
      </div>
      <div className="screen-footer">
        <button type="button" className="text-link" onClick={() => dispatch({ type: 'openParents' })}>
          {t('ui.parents')}
        </button>
      </div>
    </main>
  )
}
