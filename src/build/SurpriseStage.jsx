// Surpriza în 3D: întâi singură, rotindu-se; la `placing`, zboară în casă.
// Se încarcă separat (React.lazy), ca three.js să nu încetinească restul aplicației.
import { useEffect, useRef } from 'react'
import { createLDrawViewer } from './ldrawViewer.js'
import { stepsForSolved } from './steps.js'
import { tokenColor } from './tokens.js'
import './BuildStage.css'

// surpriseId: surpriza nouă; earlier: surprizele câștigate înainte (stau deja în casă).
// builtBefore / built: exercițiile puse pe casă înainte și după finalul seriei.
// onStatus('ready' | 'failed'), onModelLoaded({ steps, pieces }), onLanded(): când surpriza a ajuns în casă.
export default function SurpriseStage({
  set,
  surpriseId,
  earlier,
  builtBefore,
  built,
  placing,
  label,
  onStatus,
  onModelLoaded,
  onLanded,
}) {
  const containerRef = useRef(null)
  const viewerRef = useRef(null)
  const stepCountRef = useRef(null)
  const submodel = (id) => set.surprises.find((s) => s.id === id).submodel

  // Pregătim scena o singură dată pentru surpriza asta.
  useEffect(() => {
    const viewer = createLDrawViewer(containerRef.current, {
      background: tokenColor('--night', '#14162e'),
      glow: tokenColor('--accent', '#ffd23f'),
      ground: tokenColor('--night-ground', '#2c2f57'),
    })
    viewerRef.current = viewer
    let cancelled = false
    viewer
      .load(set.model)
      .then((info) => {
        if (cancelled || !info) return
        const count = viewer.markSurprises(set.surprises.map((s) => s.submodel))
        stepCountRef.current = count
        onModelLoaded?.({ steps: count, pieces: info.pieceCount })
        viewer.showRegular(stepsForSolved(builtBefore, count, set.exercises))
        viewer.revealSurprises(earlier.map(submodel))
        viewer.showSurpriseAlone(submodel(surpriseId))
        onStatus('ready')
      })
      .catch(() => {
        if (!cancelled) onStatus('failed')
      })
    return () => {
      cancelled = true
      viewer.dispose()
      viewerRef.current = null
    }
    // Scena se pregătește o singură dată per surpriză; restul props-urilor nu se schimbă între timp.
  }, [set, surpriseId]) // eslint-disable-line react-hooks/exhaustive-deps

  // „Pune-o în casă”: surpriza zboară, iar piesele rămase în cutie cad în același timp.
  useEffect(() => {
    const viewer = viewerRef.current
    if (!placing || !viewer || stepCountRef.current === null) return undefined
    const ms = viewer.placeSurprise(submodel(surpriseId), stepsForSolved(built, stepCountRef.current, set.exercises))
    const timer = setTimeout(onLanded, ms)
    return () => clearTimeout(timer)
  }, [placing]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="build-stage build-stage--night" role="img" aria-label={label}>
      <div className="build-stage__canvas" ref={containerRef} />
    </div>
  )
}
