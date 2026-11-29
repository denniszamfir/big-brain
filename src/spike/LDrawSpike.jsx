// Pagina de test a spike-ului LDraw: afișează un model 3D și (în pașii următori) îl construiește pas cu pas.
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
  const [info, setInfo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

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
    setLoading(true)
    setError(null)
    setInfo(null)
    viewerRef.current
      ?.load(model.url)
      .then((result) => {
        if (!cancelled && result) setInfo(result)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [modelId])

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
          <dl className="spike-stats">
            <dt>Timp de încărcare</dt>
            <dd>{(info.loadMs / 1000).toFixed(2)} s</dd>
            <dt>Piese</dt>
            <dd>{info.pieceCount}</dd>
            <dt>Pași de construcție</dt>
            <dd>{info.numSteps}</dd>
          </dl>
        )}

        <p className="spike-hint">Trage cu mouse-ul ca să rotești, rotița pentru zoom.</p>
      </aside>
    </div>
  )
}
