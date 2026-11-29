// Pagina de test a spike-ului LDraw: afișează un model 3D și îl construiește pas cu pas.
import { useEffect, useRef, useState } from 'react'
import { createLDrawViewer } from './ldrawViewer.js'
import './LDrawSpike.css'

const MODELS = [
  { id: 'atst', label: 'AT-ST UCS (mare)', url: '/models/10174-1-ImperialAT-ST-UCS.mpd_Packed.mpd' },
  { id: 'xwing', label: 'X-wing (mediu)', url: '/models/7140-1-X-wingFighter.mpd_Packed.mpd' },
]

export default function LDrawSpike() {
  const containerRef = useRef(null)
  const viewerRef = useRef(null)
  const [modelId, setModelId] = useState(MODELS[0].id)
  // Rezultatul ultimei încărcări: { modelId, info } sau { modelId, error }.
  const [result, setResult] = useState(null)
  const [step, setStep] = useState(-1)

  // „Se încarcă” nu e state separat: e adevărat cât timp rezultatul nu e pentru modelul ales.
  const loading = result?.modelId !== modelId
  const info = loading ? null : result.info
  const error = loading ? null : result.error
  const lastStep = info ? info.numSteps - 1 : 0

  // Creăm viewer-ul o singură dată și îl închidem când pagina dispare.
  useEffect(() => {
    const viewer = createLDrawViewer(containerRef.current)
    viewerRef.current = viewer
    return () => {
      viewer.dispose()
      viewerRef.current = null
    }
  }, [])

  // La fiecare schimbare de model, îl încărcăm.
  useEffect(() => {
    const model = MODELS.find((m) => m.id === modelId)
    let cancelled = false
    viewerRef.current
      ?.load(model.url)
      .then((loaded) => {
        if (cancelled || !loaded) return
        setResult({ modelId, info: loaded })
        setStep(loaded.numSteps - 1)
      })
      .catch((err) => {
        if (!cancelled) setResult({ modelId, error: err.message })
      })
    return () => {
      cancelled = true
    }
  }, [modelId])

  function goToStep(next) {
    const clamped = Math.max(-1, Math.min(next, lastStep))
    viewerRef.current?.setStep(clamped)
    setStep(clamped)
  }

  return (
    <div className="spike">
      <div className="spike-canvas" ref={containerRef}>
        {loading && <div className="spike-overlay">Se încarcă modelul…</div>}
        {error && <div className="spike-overlay spike-error">Eroare: {error}</div>}
      </div>

      <aside className="spike-panel">
        <h1>Spike LDraw</h1>

        <label className="spike-field">
          Model
          <select value={modelId} onChange={(e) => setModelId(e.target.value)} disabled={loading}>
            {MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </label>

        {info && (
          <>
            <section className="spike-steps">
              <div className="spike-step-label">
                Pas <strong>{step + 1}</strong> / {info.numSteps}
              </div>
              <input
                type="range"
                min={-1}
                max={lastStep}
                value={step}
                onChange={(e) => goToStep(Number(e.target.value))}
                aria-label="Pas de construcție"
              />
              <div className="spike-row">
                <button onClick={() => goToStep(step - 1)} disabled={step < 0}>
                  ◀ Pas anterior
                </button>
                <button onClick={() => goToStep(step + 1)} disabled={step >= lastStep}>
                  Pas următor ▶
                </button>
              </div>
              <div className="spike-row">
                <button onClick={() => goToStep(-1)}>De la zero</button>
                <button onClick={() => goToStep(lastStep)}>Arată tot</button>
              </div>
            </section>

            <dl className="spike-stats">
              <dt>Timp de încărcare</dt>
              <dd>{(info.loadMs / 1000).toFixed(2)} s</dd>
              <dt>Piese</dt>
              <dd>{info.pieceCount}</dd>
              <dt>Pași de construcție</dt>
              <dd>{info.numSteps}</dd>
            </dl>
          </>
        )}

        <p className="spike-hint">Trage cu mouse-ul ca să rotești, rotița pentru zoom.</p>
      </aside>
    </div>
  )
}
