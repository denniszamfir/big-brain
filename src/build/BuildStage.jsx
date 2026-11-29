// Casa 3D: arată exact câte exerciții sunt construite, fără surprize.
// Se încarcă separat (React.lazy), ca three.js să nu încetinească restul aplicației.
import { useEffect, useRef, useState } from 'react'
import { createLDrawViewer } from './ldrawViewer.js'
import { stepsForSolved } from './steps.js'
import './BuildStage.css'

const STAGE_BACKGROUND = 0xe6e9ff // --stage din tokens.css

export default function BuildStage({ set, built, onStepsKnown }) {
  const containerRef = useRef(null)
  const viewerRef = useRef(null)
  const stepCountRef = useRef(null)
  const shownRef = useRef(null) // câte exerciții sunt deja afișate pe casă
  const [ready, setReady] = useState(false)

  // Creăm viewer-ul și încărcăm modelul o singură dată per set.
  useEffect(() => {
    const viewer = createLDrawViewer(containerRef.current, { background: STAGE_BACKGROUND })
    viewerRef.current = viewer
    let cancelled = false
    viewer.load(set.model).then((info) => {
      if (cancelled || !info) return
      const count = viewer.markSurprises(set.surprises.map((s) => s.submodel))
      stepCountRef.current = count
      onStepsKnown?.(count)
      setReady(true)
    })
    return () => {
      cancelled = true
      viewer.dispose()
      viewerRef.current = null
      shownRef.current = null
    }
    // onStepsKnown e stabil (setter de state); modelul se reîncarcă doar dacă se schimbă setul.
  }, [set]) // eslint-disable-line react-hooks/exhaustive-deps

  // La fiecare „Construiește!”: piesele noi cad pe casă. La prima afișare, fără animație.
  useEffect(() => {
    const viewer = viewerRef.current
    const total = stepCountRef.current
    if (!ready || !viewer || total === null) return
    const animate = shownRef.current !== null && built > shownRef.current
    viewer.showRegular(stepsForSolved(built, total, set.exercises), { animate })
    shownRef.current = built
  }, [ready, built, set])

  return (
    <div className="build-stage">
      <div className="build-stage__canvas" ref={containerRef} />
      <img className={`build-stage__poster ${ready ? 'build-stage__poster--hidden' : ''}`} src={set.image} alt="" />
    </div>
  )
}
