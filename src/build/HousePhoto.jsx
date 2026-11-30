// Poza casei construite de Sof (pentru diplomă), făcută din modelul 3D: toată casa, cu surprizele
// câștigate. Modelul se încarcă într-o scenă ascunsă, se face o poză, apoi scena se închide.
// Arătăm poza ca <img>, pentru că o imagine se printează sigur (un canvas WebGL iese uneori alb).
// Cât timp se încarcă (sau dacă browserul nu are WebGL), apare imaginea setului.
// Se încarcă separat (React.lazy), ca three.js să nu încetinească restul aplicației.
import { useEffect, useRef, useState } from 'react'
import { createLDrawViewer } from './ldrawViewer.js'
import { tokenColor } from './tokens.js'
import './HousePhoto.css'

// Pozele făcute în această sesiune, ca să nu reîncărcăm modelul la a doua deschidere.
const photos = new Map()
// Camera din aplicație lasă loc în jurul casei; în poză o vrem mai aproape.
const ZOOM = 1.25

// Câteva cadre de așteptare după așezarea casei, ca scena să fie desenată complet.
const nextFrames = (count, callback) =>
  requestAnimationFrame(() => (count <= 1 ? callback() : nextFrames(count - 1, callback)))

// unlocked: id-urile surprizelor câștigate; onModelLoaded({ steps, pieces }) după încărcare.
export default function HousePhoto({ set, unlocked = [], alt = '', className = '', onModelLoaded }) {
  const key = `${set.id}|${unlocked.join(',')}`
  const stageRef = useRef(null)
  const [src, setSrc] = useState(() => photos.get(key) ?? null)

  useEffect(() => {
    if (photos.has(key)) return undefined
    let viewer = null
    try {
      viewer = createLDrawViewer(stageRef.current, {
        background: tokenColor('--stage', '#e6e9ff'),
        ground: tokenColor('--stage-ground', '#d3d8f5'),
      })
    } catch {
      return undefined // fără WebGL: rămâne imaginea setului
    }
    let cancelled = false
    viewer
      .load(set.model)
      .then((info) => {
        if (cancelled || !info) return
        const steps = viewer.markSurprises(set.surprises.map((s) => s.submodel))
        viewer.revealSurprises(set.surprises.filter((s) => unlocked.includes(s.id)).map((s) => s.submodel))
        viewer.showRegular(steps)
        onModelLoaded?.({ steps, pieces: info.pieceCount })
        nextFrames(3, () => {
          if (cancelled) return
          const photo = viewer.snapshot({ type: 'image/jpeg', quality: 0.92, zoom: ZOOM })
          photos.set(key, photo)
          setSrc(photo)
          viewer.dispose()
          viewer = null
        })
      })
      .catch(() => {})
    return () => {
      cancelled = true
      viewer?.dispose()
    }
    // Poza depinde doar de set și de surprize (cheia); callback-ul se citește la încărcare.
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <img className={`house-photo ${src ? '' : 'house-photo--poster'} ${className}`} src={src ?? set.image} alt={alt} />
      {!src && <div className="house-photo__stage" ref={stageRef} aria-hidden="true" />}
    </>
  )
}
