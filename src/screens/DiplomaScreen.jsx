// Diploma de constructor (după casa terminată, din ⑦): card modern cu medalie. În stânga numele și
// ce a realizat Sof; în dreapta, pe panoul indigo, poza casei ei din modelul 3D, cu o medalie;
// jos, ștampila „Big Brain”. „Printează” deschide dialogul de print (A4 orizontal, sau PDF).
import { lazy, Suspense, useCallback, useState } from 'react'
import { isSetComplete } from '../app/state.js'
import { diplomaData } from '../app/diploma.js'
import { getSet } from '../catalog/catalog.js'
import BrickButton from '../components/BrickButton.jsx'
import { AwardIcon, PrintIcon, StarIcon } from '../components/icons.jsx'
import TopBar from '../components/TopBar.jsx'
import { t } from '../i18n/index.js'
import { setProgressOf } from '../storage/progress.js'
import './Screen.css'
import './DiplomaScreen.css'

const HousePhoto = lazy(() => import('../build/HousePhoto.jsx'))

// Ștampila rotundă: textul merge pe cerc, steaua stă în mijloc.
function Stamp() {
  const text = `${t('diploma.stamp')} • ${t('diploma.stamp')} • `
  return (
    <svg className="diploma__stamp" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <path id="diploma-stamp-circle" d="M50,50 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1 -72,0" />
      </defs>
      <circle cx="50" cy="50" r="47" className="diploma__stamp-ring" />
      <circle cx="50" cy="50" r="26" className="diploma__stamp-inner" />
      <text className="diploma__stamp-text">
        <textPath href="#diploma-stamp-circle" textLength="224" lengthAdjust="spacing">
          {text}
        </textPath>
      </text>
      <path
        className="diploma__stamp-star"
        d="M50 36l4.2 8.6 9.5 1.4-6.9 6.7 1.6 9.4L50 57.7l-8.4 4.4 1.6-9.4-6.9-6.7 9.5-1.4z"
      />
    </svg>
  )
}

export default function DiplomaScreen({ state, dispatch }) {
  const setId = state.progress.selection.setId
  const set = getSet(setId)
  const [openedAt] = useState(() => Date.now())
  const onModelLoaded = useCallback((model) => dispatch({ type: 'modelLoaded', setId, ...model }), [dispatch, setId])

  if (!set || !isSetComplete(state.progress, set.id)) return null

  const data = diplomaData(state.progress, set.id, state.models, openedAt)
  const setName = t(`set.${set.id}`)
  const { surprises } = setProgressOf(state.progress, set.id)
  const facts = [
    [t('diploma.date'), t('diploma.dateValue', { at: data.date })],
    [t('diploma.firstTry'), t('summary.percent', { n: data.firstTryPercent })],
    data.pieces
      ? [t('diploma.pieces'), String(data.pieces)]
      : [t('diploma.exercises'), String(data.exercises)],
  ]

  return (
    <main className="screen diploma-screen">
      <TopBar
        title={t('diploma.title')}
        onBack={() => dispatch({ type: 'back' })}
        soundOn={state.progress.settings.sound}
        onToggleSound={() => dispatch({ type: 'toggleSound' })}
      />

      <article className="diploma" aria-label={t('diploma.tag')}>
        <section className="diploma__content">
          <p className="diploma__tag">
            <AwardIcon />
            {t('diploma.tag')}
          </p>
          <h2 className="diploma__set">{setName}</h2>
          <p className="diploma__name">{data.name}</p>
          <p className="diploma__text">{t('diploma.text', { exercises: data.exercises })}</p>

          <dl className="diploma__facts">
            {facts.map(([label, value]) => (
              <div key={label} className="diploma__fact">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <Stamp />
        </section>

        <section className="diploma__panel">
          <span className="diploma__confetti diploma__confetti--1" />
          <span className="diploma__confetti diploma__confetti--2" />
          <span className="diploma__confetti diploma__confetti--3" />
          <span className="diploma__confetti diploma__confetti--4" />
          <span className="diploma__confetti diploma__confetti--5" />
          <figure className="diploma__photo">
            <Suspense fallback={<img className="house-photo house-photo--poster" src={set.image} alt="" />}>
              <HousePhoto
                set={set}
                unlocked={surprises}
                alt={t('diploma.photoAlt', { set: setName, name: data.name })}
                onModelLoaded={onModelLoaded}
              />
            </Suspense>
            <span className="diploma__medal" aria-hidden="true">
              <span className="diploma__medal-ribbon diploma__medal-ribbon--left" />
              <span className="diploma__medal-ribbon diploma__medal-ribbon--right" />
              <span className="diploma__medal-coin">
                <StarIcon />
              </span>
            </span>
          </figure>
        </section>
      </article>

      <footer className="diploma-screen__actions">
        <BrickButton size="lg" onClick={() => window.print()} autoFocus>
          <PrintIcon />
          {t('diploma.print')}
        </BrickButton>
        <p className="diploma-screen__hint">{t('diploma.printHint')}</p>
      </footer>
    </main>
  )
}
