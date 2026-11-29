// Casa 3D: arată exact câte exerciții sunt construite, plus surprizele deja câștigate.
// Se încarcă separat (React.lazy), ca three.js să nu încetinească restul aplicației.
import { useEffect, useRef, useState } from 'react'
import { SERIES_LENGTH } from '../exercises/series.js'
import { createLDrawViewer } from './ldrawViewer.js'
import { glowingSteps, stepsForSolved } from './steps.js'
import { tokenColor } from './tokens.js'
import './BuildStage.css'

// firstTry: numerele exercițiilor din set (de la 1) rezolvate din prima; piesele lor strălucesc.
// unlocked: id-urile surprizelor câștigate (stau în casă).
// onModelLoaded({ steps, pieces }): pașii obișnuiți și piesele modelului, după încărcare.
// celebrate: rotirea de sărbătoare; replayKey: la fiecare valoare nouă (> 0) pornește reluarea
// construcției, iar onReplayDone() se cheamă la final (casa terminată).
export default function BuildStage({
  set,
  built,
  firstTry = [],
  unlocked = [],
  celebrate = false,
  replayKey = 0,
  onModelLoaded,
  onReplayDone,
}) {
  const containerRef = useRef(null)
  const viewerRef = useRef(null)
  const stepCountRef = useRef(null)
  const shownRef = useRef(null) // câte exerciții sunt deja afișate pe casă
  const firstTryRef = useRef(firstTry)
  const [ready, setReady] = useState(false)

  // Lista „din prima” se citește doar la construire; o ținem la zi fără să redesenăm casa.
  // (Efectele rulează în ordinea declarării, deci e la zi înainte de efectul de construire.)
  useEffect(() => {
    firstTryRef.current = firstTry
  }, [firstTry])

  // Creăm viewer-ul și încărcăm modelul o singură dată per set.
  useEffect(() => {
    const viewer = createLDrawViewer(containerRef.current, {
      background: tokenColor('--stage', '#e6e9ff'),
      glow: tokenColor('--accent', '#ffd23f'),
      ground: tokenColor('--stage-ground', '#d3d8f5'),
    })
    viewerRef.current = viewer
    let cancelled = false
    viewer.load(set.model).then((info) => {
      if (cancelled || !info) return
      const count = viewer.markSurprises(set.surprises.map((s) => s.submodel))
      // Surprizele se schimbă doar între serii (alt ecran), deci le citim o dată, la încărcare.
      viewer.revealSurprises(set.surprises.filter((s) => unlocked.includes(s.id)).map((s) => s.submodel))
      stepCountRef.current = count
      onModelLoaded?.({ steps: count, pieces: info.pieceCount })
      setReady(true)
    })
    return () => {
      cancelled = true
      viewer.dispose()
      viewerRef.current = null
      shownRef.current = null
    }
    // Modelul se reîncarcă doar dacă se schimbă setul; callback-urile se citesc doar la încărcare.
  }, [set]) // eslint-disable-line react-hooks/exhaustive-deps

  // La fiecare „Construiește!”: piesele noi cad pe casă. La prima afișare, fără animație.
  useEffect(() => {
    const viewer = viewerRef.current
    const total = stepCountRef.current
    if (!ready || !viewer || total === null) return
    const animate = shownRef.current !== null && built > shownRef.current
    const glowSteps = animate
      ? glowingSteps(shownRef.current, built, total, set.exercises, (k) => firstTryRef.current.includes(k))
      : []
    viewer.showRegular(stepsForSolved(built, total, set.exercises), { animate, glowSteps })
    shownRef.current = built
  }, [ready, built, set])

  useEffect(() => {
    if (ready) viewerRef.current?.celebrate(celebrate)
  }, [ready, celebrate])

  // „Vezi cum ai construit-o”: surpriza seriei i apare când reluarea ajunge la finalul seriei i.
  useEffect(() => {
    const viewer = viewerRef.current
    const total = stepCountRef.current
    if (!ready || !viewer || !replayKey) return undefined
    const surprisesAt = set.surprises
      .map((s, i) => ({ id: s.id, name: s.submodel, count: stepsForSolved((i + 1) * SERIES_LENGTH, total, set.exercises) }))
      .filter((s) => unlocked.includes(s.id))
    let cancelled = false
    viewer.replay({ surprisesAt }).then(() => {
      if (!cancelled) onReplayDone?.()
    })
    return () => {
      cancelled = true
    }
    // Reluarea pornește doar la o cheie nouă; restul se citește în momentul pornirii.
  }, [ready, replayKey]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="build-stage">
      <div className="build-stage__canvas" ref={containerRef} />
      <img className={`build-stage__poster ${ready ? 'build-stage__poster--hidden' : ''}`} src={set.image} alt="" />
    </div>
  )
}
