// Viewer 3D pentru modele LDraw, fără React, ca să poată fi refolosit oriunde.
// Folosire:
//   const viewer = createLDrawViewer(containerElement, { onFps: (fps) => … })
//   const info = await viewer.load('/models/model.mpd')
//   viewer.setStep(n, { animate: true })           // toate piesele până la pasul n (spike)
//   const count = viewer.markSurprises([...nume])   // ascunde surprizele, întoarce nr. de pași obișnuiți
//   viewer.showRegular(k, { animate: true })        // primii k pași obișnuiți + camera pe ei (aplicația)
//   viewer.revealSurprises([...nume])               // surprizele deja câștigate stau în casă
//   viewer.showSurpriseAlone(nume)                  // doar surpriza, rotindu-se (ecranul surprizei)
//   const ms = viewer.placeSurprise(nume, k)         // surpriza zboară în casă (k pași construiți)
//   viewer.celebrate(true)                          // rotirea de sărbătoare (casa terminată)
//   await viewer.replay({ surprisesAt })            // reluarea construcției în ~10 s
//   const png = viewer.snapshot()                   // poza scenei de acum (diploma)
//   viewer.dispose()

import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { LDrawLoader } from 'three/addons/loaders/LDrawLoader.js'
import { LDrawConditionalLineMaterial } from 'three/addons/materials/LDrawConditionalLineMaterial.js'
import { cameraDistance, frameFor } from './framing.js'
import { landingShift } from './landing.js'
import { regularSteps, stepLimit } from './steps.js'

const ANIM_DURATION_MS = 450
const MAX_STAGGER_TOTAL_MS = 600
const CAMERA_MOVE_MS = 600
const GLOW_MS = 1500
const GLOW_STRENGTH = 0.9
const SPARKLE_MS = 1200
const SPARKLE_MAX = 120
const FLIGHT_MS = 1100 // zborul surprizei în casă
const HOP_MS = 600 // surpriza urcă la locul ei când casa crește
const SPIN_PER_MS = 0.0012 // rotirea surprizei pe ecranul ei (radiani pe ms)
const CELEBRATE_SPEED = 1.5 // rotirea de sărbătoare (OrbitControls: 2 = o tură în ~30 s)
const REPLAY_MS = 10000 // „Vezi cum ai construit-o”
const REPLAY_TICK_MS = 40

// ground: culoarea discului de sol de sub casă (null = fără sol, ca în spike).
export function createLDrawViewer(container, { onFps, background = 0xeef3f6, glow = 0xffd23f, ground = null } = {}) {
  // --- scena, camera, renderer ---
  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(window.devicePixelRatio)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  container.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(background)
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture

  const camera = new THREE.PerspectiveCamera(45, 1, 1, 20000)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true

  let model = null
  let disposed = false
  let loadToken = 0
  let currentStep = -1
  let regular = null // pașii obișnuiți (fără surprize), după markSurprises
  let modelRadius = 1
  let fullBox = null // cutia casei complete, în lume
  let animations = [] // { obj, fromPos, toPos, toScale, start }
  let cameraMove = null // { fromTarget, toTarget, fromDistance, toDistance, start }
  let glows = [] // { meshes: [{ mesh, original, copy }], start }
  let sparkles = [] // { points, start }
  const glowColor = new THREE.Color(glow)
  const surpriseRoots = new Map() // nume → grupurile sub-modelului (de obicei unul)
  let flights = [] // { obj, from, to, start, duration, arc } — poziții în lume
  let alone = null // grupul cu surpriza afișată singură, care se rotește
  let lastFrame = null
  let groundDisc = null // solul de sub casă, ca surprizele puse „pe sol” să nu pară că plutesc
  let replayTimer = null

  // --- redimensionare automată după container ---
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = container
    if (!w || !h) return
    renderer.setSize(w, h)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(container)
  resize()

  // Măsurăm FPS: câte cadre s-au desenat în ultima jumătate de secundă.
  let frames = 0
  let fpsWindowStart = performance.now()

  renderer.setAnimationLoop((now) => {
    updateAnimations(now)
    updateGlows(now)
    updateSparkles(now)
    updateCameraMove(now)
    updateFlights(now)
    if (alone && lastFrame !== null && !prefersReducedMotion()) alone.rotation.y += (now - lastFrame) * SPIN_PER_MS
    lastFrame = now
    controls.update()
    renderer.render(scene, camera)

    frames++
    const elapsed = now - fpsWindowStart
    if (elapsed >= 500) {
      onFps?.(Math.round((frames * 1000) / elapsed))
      frames = 0
      fpsWindowStart = now
    }
  })

  // --- încărcare model ---
  async function load(url) {
    const token = ++loadToken
    const start = performance.now()

    const loader = new LDrawLoader()
    loader.setConditionalLineMaterial(LDrawConditionalLineMaterial)
    const group = await loader.loadAsync(url)

    // Între timp s-a cerut alt model sau viewer-ul a fost închis: aruncăm rezultatul.
    if (disposed || token !== loadToken) {
      disposeObject(group)
      return null
    }

    if (model) {
      scene.remove(model)
      disposeObject(model)
    }
    model = group
    // LDraw are axa Y în jos; rotim 180° ca modelul să stea drept.
    model.rotation.x = Math.PI
    scene.add(model)
    frameCamera()
    // Pornim cu modelul complet construit, ca să se vadă ce s-a încărcat.
    setStep(model.userData.numBuildingSteps - 1)

    return {
      loadMs: Math.round(performance.now() - start),
      pieceCount: countPieces(model),
      numSteps: model.userData.numBuildingSteps ?? 1,
    }
  }

  // Încadrează camera pe tot modelul.
  function frameCamera() {
    model.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(model)
    fullBox = box
    const center = box.getCenter(new THREE.Vector3())
    const radius = box.getSize(new THREE.Vector3()).length() * 0.5
    modelRadius = radius
    controls.target.copy(center)
    camera.position.set(-1.6, 0.9, 1.4).normalize().multiplyScalar(cameraDistance(radius, camera.aspect)).add(center)
    camera.near = radius / 100
    camera.far = radius * 20
    camera.updateProjectionMatrix()
    controls.update()
    addGround(box, radius)
  }

  // Un disc estompat sub casă, la nivelul solului.
  function addGround(box, radius) {
    if (ground === null) return
    if (groundDisc) {
      scene.remove(groundDisc)
      groundDisc.geometry.dispose()
      groundDisc.material.dispose()
    }
    groundDisc = new THREE.Mesh(
      new THREE.CircleGeometry(radius * 0.8, 64),
      new THREE.MeshBasicMaterial({
        color: ground,
        map: sparkleTexture(),
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        toneMapped: false, // culoarea exactă a tokenului
      }),
    )
    groundDisc.rotation.x = -Math.PI / 2
    const center = box.getCenter(new THREE.Vector3())
    groundDisc.position.set(center.x, box.min.y - 0.5, center.z)
    scene.add(groundDisc)
  }

  // Arată doar piesele până la pasul `step` inclusiv. -1 = nimic construit.
  // Cu { animate: true } și pas înainte, piesele noi „cad” la locul lor.
  // Întoarce durata (ms) a actualizării, ca măsurătoare.
  function setStep(step, { animate = false } = {}) {
    if (!model) return 0
    const start = performance.now()
    const previous = applyStep(step)
    if (animate && currentStep > previous) startDropAnimations(partsBetween(previous, currentStep))
    return performance.now() - start
  }

  // Schimbă doar ce se vede (fără animații); întoarce pasul de dinainte.
  // Cu `keepAnimations`, piesele care încă se așază își termină căderea (la reluarea construcției).
  function applyStep(step, keepAnimations = false) {
    if (!keepAnimations) finishAnimations()
    const last = model.userData.numBuildingSteps - 1
    const previous = currentStep
    currentStep = Math.max(-1, Math.min(step, last))
    model.traverse((obj) => {
      if (!obj.isGroup) return
      // O surpriză ascunsă rămâne ascunsă, cu tot ce conține; una dezvăluită se vede întreagă,
      // indiferent de pas (pașii ei din model vin după casă).
      obj.visible = obj.userData.inSurprise
        ? !obj.userData.hiddenSurprise
        : obj.userData.buildingStep <= currentStep
    })
    return previous
  }

  // Piesele obișnuite apărute între doi pași.
  const partsBetween = (from, to) =>
    collectParts(model, (p) => p.userData.buildingStep > from && p.userData.buildingStep <= to && !p.userData.inSurprise)

  // Camera se uită la piesele vizibile (vezi framing.js). Păstrăm direcția din care privește Sof,
  // schimbăm doar punctul privit și distanța; cu { animate }, lin.
  // Cu { whole }, încadrează casa completă (la reluarea construcției).
  function frameVisible({ animate = false, whole = false } = {}) {
    const visible = whole ? fullBox : visibleBox(model)
    const frame = frameFor(visible.isEmpty() ? null : toPlain(visible), toPlain(fullBox))
    const toTarget = new THREE.Vector3(...frame.center)
    const toDistance = cameraDistance(frame.radius, camera.aspect)
    if (!animate || prefersReducedMotion()) {
      cameraMove = null
      placeCamera(toTarget, toDistance)
      return
    }
    cameraMove = {
      fromTarget: controls.target.clone(),
      toTarget,
      fromDistance: camera.position.distanceTo(controls.target),
      toDistance,
      start: performance.now(),
    }
  }

  function placeCamera(target, distance) {
    const direction = camera.position.clone().sub(controls.target).normalize()
    controls.target.copy(target)
    camera.position.copy(target).addScaledVector(direction, distance)
  }

  function updateCameraMove(now) {
    if (!cameraMove) return
    // Timpul cadrului (requestAnimationFrame) poate fi puțin înaintea lui performance.now(),
    // deci limităm la 0: altfel camera ar da înapoi chiar după pornirea mișcării.
    const t = Math.min(1, Math.max(0, (now - cameraMove.start) / CAMERA_MOVE_MS))
    const k = easeOutCubic(t)
    placeCamera(
      cameraMove.fromTarget.clone().lerp(cameraMove.toTarget, k),
      cameraMove.fromDistance + (cameraMove.toDistance - cameraMove.fromDistance) * k,
    )
    if (t >= 1) cameraMove = null
  }

  // Ascunde sub-modelele-surpriză (după nume) și întoarce câți pași obișnuiți rămân.
  function markSurprises(names) {
    if (!model) return 0
    const wanted = names.map((name) => name.toLowerCase())
    model.traverse((obj) => {
      const name = obj.isGroup && wanted.find((n) => obj.name.toLowerCase().endsWith(n))
      if (!name || obj.userData.inSurprise) return
      obj.userData.hiddenSurprise = true
      obj.userData.home = obj.position.clone() // locul din model, înainte de orice coborâre
      surpriseRoots.set(name, [...(surpriseRoots.get(name) ?? []), obj])
      obj.traverse((inner) => {
        inner.userData.inSurprise = true
      })
    })
    regular = regularSteps(
      collectParts(model).map((p) => ({ step: p.userData.buildingStep, inSurprise: Boolean(p.userData.inSurprise) })),
    )
    return regular.length
  }

  // Arată primii `count` pași obișnuiți (fără surprize) și încadrează camera pe ei.
  // Camera se calculează înainte de cădere, pe pozițiile finale ale pieselor.
  // glowSteps: pașii obișnuiți (de la 1) câștigați din prima; piesele lor strălucesc la aterizare.
  // Opțiuni pentru reluare: keepAnimations (piesele anterioare își termină căderea) și
  // frame: false (camera rămâne pe loc).
  function showRegular(count, { animate = false, glowSteps = [], keepAnimations = false, frame = true } = {}) {
    if (!model || !regular) return
    const previous = applyStep(stepLimit(regular, count), keepAnimations)
    settleSurprises({ animate })
    if (frame) frameVisible({ animate })
    if (!animate || currentStep <= previous) return

    const parts = partsBetween(previous, currentStep)
    const glowing = new Set(glowSteps.map((i) => regular[i - 1]))
    const glowParts = parts.filter((p) => glowing.has(p.userData.buildingStep))
    // Pozițiile finale, luate înainte ca piesele să fie ridicate pentru cădere.
    const sparkleSpots = glowParts.map((p) => p.getWorldPosition(new THREE.Vector3()))
    const starts = startDropAnimations(parts)
    const landing = new Map(parts.map((p, i) => [p, starts[i] + ANIM_DURATION_MS * 0.8]))
    glowParts.forEach((p) => startGlow(p, landing.get(p)))
    if (glowParts.length > 0 && !prefersReducedMotion()) {
      startSparkles(sparkleSpots, Math.max(...glowParts.map((p) => landing.get(p))))
    }
  }

  // --- strălucirea pieselor „din prima” ---
  // Materialele LDraw sunt comune pentru toate piesele de aceeași culoare, deci fiecare piesă
  // care strălucește primește o copie, pe care o aruncăm după ce strălucirea se stinge.
  function startGlow(part, start) {
    const meshes = []
    part.traverse((obj) => {
      if (!obj.isMesh) return
      const original = obj.material
      const copy = mapMaterials(original, (m) => {
        const c = m.clone()
        if (c.emissive) {
          c.emissive = glowColor.clone()
          c.emissiveIntensity = 0
        }
        return c
      })
      obj.material = copy
      meshes.push({ mesh: obj, original, copy })
    })
    glows.push({ meshes, start })
  }

  function updateGlows(now) {
    if (glows.length === 0) return
    glows = glows.filter((glow) => {
      const t = (now - glow.start) / GLOW_MS
      if (t < 0) return true
      // Se aprinde repede (15% din timp), apoi se stinge încet.
      const intensity = GLOW_STRENGTH * (t < 0.15 ? t / 0.15 : Math.max(0, 1 - (t - 0.15) / 0.85))
      glow.meshes.forEach(({ copy }) =>
        mapMaterials(copy, (m) => {
          if (m.emissive) m.emissiveIntensity = intensity
        }),
      )
      if (t < 1) return true
      endGlow(glow)
      return false
    })
  }

  function endGlow(glow) {
    glow.meshes.forEach(({ mesh, original, copy }) => {
      mesh.material = original
      mapMaterials(copy, (m) => m.dispose())
    })
  }

  // Scântei aurii care urcă puțin și se sting, deasupra pieselor care strălucesc.
  function startSparkles(spots, start) {
    const perSpot = Math.max(2, Math.floor(SPARKLE_MAX / spots.length))
    const count = Math.min(SPARKLE_MAX, spots.length * perSpot)
    const spread = modelRadius * 0.05
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const spot = spots[i % spots.length]
      positions[i * 3] = spot.x + (Math.random() - 0.5) * spread
      positions[i * 3 + 1] = spot.y + Math.random() * spread
      positions[i * 3 + 2] = spot.z + (Math.random() - 0.5) * spread
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const material = new THREE.PointsMaterial({
      color: glowColor,
      size: modelRadius * 0.025,
      map: sparkleTexture(),
      transparent: true,
      opacity: 0,
      // Amestec normal: pe fundalul deschis al scenei, cel aditiv ar albi scânteile.
      depthWrite: false,
    })
    const points = new THREE.Points(geometry, material)
    scene.add(points)
    sparkles.push({ points, start })
  }

  function updateSparkles(now) {
    if (sparkles.length === 0) return
    sparkles = sparkles.filter((s) => {
      const t = (now - s.start) / SPARKLE_MS
      if (t < 0) return true
      s.points.position.y = modelRadius * 0.08 * easeOutCubic(Math.min(t, 1))
      s.points.material.opacity = t < 0.2 ? t / 0.2 : Math.max(0, 1 - (t - 0.2) / 0.8)
      if (t < 1) return true
      removeSparkles(s)
      return false
    })
  }

  function removeSparkles(s) {
    scene.remove(s.points)
    s.points.geometry.dispose()
    s.points.material.dispose()
  }

  // --- surprizele ---
  const rootsOf = (name) => surpriseRoots.get(name.toLowerCase()) ?? []
  const revealedRoots = () => [...surpriseRoots.values()].flat().filter((root) => !root.userData.hiddenSurprise)

  // Surprizele câștigate înainte stau în casă (fără animație).
  function revealSurprises(names) {
    if (!model) return
    names.forEach((name) => rootsOf(name).forEach((root) => (root.userData.hiddenSurprise = false)))
    applyStep(currentStep)
    settleSurprises({ animate: false })
  }

  // Unde stă acum fiecare surpriză din casă (vezi landing.js); cu { animate }, urcă printr-un salt.
  function settleSurprises({ animate }) {
    if (revealedRoots().length === 0) return // fără surprize, nimic de calculat (reluarea e mai rapidă)
    const built = collectParts(model, (p) => !p.userData.inSurprise && isRendered(p)).map((p) =>
      toPlain(new THREE.Box3().setFromObject(p)),
    )
    for (const root of revealedRoots()) {
      if (flights.some((f) => f.obj === root)) continue
      const from = root.getWorldPosition(new THREE.Vector3())
      root.position.copy(root.userData.home)
      root.updateMatrixWorld(true)
      const shift = landingShift(toPlain(new THREE.Box3().setFromObject(root)), built, fullBox.min.y)
      const to = root.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, shift, 0))
      setWorldPosition(root, to)
      const moved = from.distanceTo(to) > 0.5
      if (animate && root.userData.placed && moved && !prefersReducedMotion()) {
        startFlight(root, from, to, HOP_MS, modelRadius * 0.08)
      }
      root.userData.placed = true
    }
  }

  // Doar surpriza, mărită și rotindu-se, pe o copie (casa rămâne neatinsă, dar ascunsă).
  function showSurpriseAlone(name) {
    const [root] = rootsOf(name)
    if (!model || !root) return
    leaveAlone()
    model.updateMatrixWorld(true)
    const copy = root.clone(true)
    copy.traverse((obj) => (obj.visible = true))
    root.matrixWorld.decompose(copy.position, copy.quaternion, copy.scale)
    copy.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(copy)
    const center = box.getCenter(new THREE.Vector3())
    alone = new THREE.Group()
    alone.position.copy(center)
    copy.position.sub(center)
    alone.add(copy)
    scene.add(alone)
    model.visible = false
    if (groundDisc) groundDisc.visible = false
    cameraMove = null
    const radius = box.getSize(new THREE.Vector3()).length() * 0.5
    placeCamera(center, cameraDistance(radius, camera.aspect) * 1.4)
  }

  function leaveAlone() {
    if (!alone) return
    scene.remove(alone) // geometria și materialele sunt ale casei; nu le eliberăm
    alone = null
    model.visible = true
    if (groundDisc) groundDisc.visible = true
  }

  // Surpriza zboară în casă și aterizează la locul ei (sau sub el). `count` = pași obișnuiți construiți.
  // Piesele încă necăzute până la `count` cad în același timp. Întoarce durata zborului (ms).
  // `replaying`: în reluare, piesele în cădere nu se opresc și camera rămâne pe casa completă.
  function placeSurprise(name, count, { replaying = false } = {}) {
    const roots = rootsOf(name)
    if (!model || roots.length === 0) return 0
    leaveAlone()
    roots.forEach((root) => {
      root.userData.hiddenSurprise = false
      root.userData.placed = false
    })
    // Pune și surpriza la locul ei, apoi încadrează camera.
    showRegular(count, { animate: true, keepAnimations: replaying, frame: !replaying })
    if (prefersReducedMotion()) return 0
    roots.forEach((root) => {
      const to = root.getWorldPosition(new THREE.Vector3())
      const from = to.clone().add(new THREE.Vector3(0, modelRadius * 0.6, 0))
      setWorldPosition(root, from)
      startFlight(root, from, to, FLIGHT_MS, modelRadius * 0.25)
    })
    return FLIGHT_MS
  }

  // --- casa terminată ---
  // Rotirea de sărbătoare: camera se învârte încet în jurul casei.
  function celebrate(on) {
    controls.autoRotate = on && !prefersReducedMotion()
    controls.autoRotateSpeed = CELEBRATE_SPEED
  }

  // „Vezi cum ai construit-o”: casa se reconstruiește de la zero în `durationMs`; fiecare surpriză
  // zboară în casă când reluarea trece de pasul ei (surprisesAt: [{ name, count }]).
  // Întoarce o promisiune care se termină odată cu reluarea.
  function replay({ durationMs = REPLAY_MS, surprisesAt = [] } = {}) {
    if (!model || !regular) return Promise.resolve()
    stopReplay()
    const total = regular.length
    const waiting = surprisesAt.filter((s) => rootsOf(s.name).length > 0)
    flights = []
    waiting.forEach((s) =>
      rootsOf(s.name).forEach((root) => {
        root.userData.hiddenSurprise = true
        root.userData.placed = false
      }),
    )
    if (prefersReducedMotion()) {
      waiting.forEach((s) => rootsOf(s.name).forEach((root) => (root.userData.hiddenSurprise = false)))
      showRegular(total)
      return Promise.resolve()
    }

    // Camera se încadrează o dată pe casa completă; casa crește în cadru, ca un time-lapse.
    showRegular(0, { frame: false })
    frameVisible({ animate: true, whole: true })
    return new Promise((resolve) => {
      const start = performance.now()
      let shown = 0
      const tick = () => {
        const t = Math.min(1, (performance.now() - start) / durationMs)
        const next = Math.round(t * total)
        if (next > shown) {
          shown = next
          showRegular(shown, { animate: true, keepAnimations: true, frame: false })
          waiting
            .filter((s) => s.count <= shown && rootsOf(s.name)[0].userData.hiddenSurprise)
            .forEach((s) => placeSurprise(s.name, shown, { replaying: true }))
        }
        if (t < 1) {
          replayTimer = setTimeout(tick, REPLAY_TICK_MS)
        } else {
          replayTimer = null
          resolve()
        }
      }
      tick()
    })
  }

  function stopReplay() {
    clearTimeout(replayTimer)
    replayTimer = null
  }

  function startFlight(obj, from, to, duration, arc) {
    flights = flights.filter((f) => f.obj !== obj)
    flights.push({ obj, from, to, start: performance.now(), duration, arc })
  }

  function updateFlights(now) {
    if (flights.length === 0) return
    flights = flights.filter((f) => {
      const t = Math.min(1, Math.max(0, (now - f.start) / f.duration))
      const pos = f.from.clone().lerp(f.to, easeInOutCubic(t))
      pos.y += Math.sin(Math.PI * t) * f.arc
      setWorldPosition(f.obj, pos)
      return t < 1
    })
  }

  // Pentru fiecare piesă nouă: pornește deasupra (în coordonatele lumii) și coboară la locul ei.
  // Întoarce momentul în care pornește fiecare piesă (în ordinea din `parts`).
  function startDropAnimations(parts) {
    const now = performance.now()
    const stagger = parts.length > 1 ? Math.min(60, MAX_STAGGER_TOTAL_MS / parts.length) : 0
    const dropHeight = modelRadius * 0.25
    model.updateMatrixWorld(true)

    parts.forEach((obj, i) => {
      const toPos = obj.position.clone()
      const toScale = obj.scale.clone()
      // Punctul „deasupra” e calculat în lume și convertit în sistemul de coordonate al părintelui,
      // pentru că modelul e rotit și piesele pot sta în sub-modele rotite.
      const worldTarget = obj.getWorldPosition(new THREE.Vector3())
      const worldStart = worldTarget.clone().add(new THREE.Vector3(0, dropHeight, 0))
      const fromPos = obj.parent.worldToLocal(worldStart)

      obj.position.copy(fromPos)
      obj.scale.copy(toScale).multiplyScalar(0.6)
      animations.push({ obj, fromPos, toPos, toScale, start: now + i * stagger })
    })
    return parts.map((_, i) => now + i * stagger)
  }

  function updateAnimations(now) {
    if (animations.length === 0) return
    animations = animations.filter((a) => {
      const t = Math.min(1, Math.max(0, (now - a.start) / ANIM_DURATION_MS))
      a.obj.position.lerpVectors(a.fromPos, a.toPos, easeOutCubic(t))
      a.obj.scale.copy(a.toScale).multiplyScalar(0.6 + 0.4 * easeOutBack(t))
      return t < 1
    })
  }

  // Duce imediat la final animațiile în curs (ex. când utilizatorul apasă rapid de mai multe ori).
  function finishAnimations() {
    animations.forEach((a) => {
      a.obj.position.copy(a.toPos)
      a.obj.scale.copy(a.toScale)
    })
    animations = []
  }

  // O poză a scenei de acum, ca imagine PNG (data URL). Desenăm cadrul chiar înainte de citire,
  // deci nu e nevoie de `preserveDrawingBuffer` (care ar încetini viewer-ul tot timpul).
  // zoom > 1 apropie camera de casă (doar pentru poză; viewer-ul se închide oricum după).
  function snapshot({ type = 'image/png', quality, zoom = 1 } = {}) {
    finishAnimations()
    cameraMove = null
    if (zoom !== 1) placeCamera(controls.target.clone(), camera.position.distanceTo(controls.target) / zoom)
    controls.update()
    renderer.render(scene, camera)
    return renderer.domElement.toDataURL(type, quality)
  }

  function dispose() {
    disposed = true
    stopReplay()
    animations = []
    glows.forEach(endGlow)
    glows = []
    sparkles.forEach(removeSparkles)
    sparkles = []
    flights = []
    if (alone) scene.remove(alone)
    alone = null
    groundDisc?.geometry.dispose()
    groundDisc?.material.dispose()
    renderer.setAnimationLoop(null)
    resizeObserver.disconnect()
    controls.dispose()
    if (model) disposeObject(model)
    scene.environment?.dispose()
    pmrem.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }

  return {
    load,
    setStep,
    markSurprises,
    showRegular,
    revealSurprises,
    showSurpriseAlone,
    placeSurprise,
    celebrate,
    replay,
    snapshot,
    dispose,
  }
}

// Mută un obiect astfel încât să ajungă în punctul `world` (părintele poate fi rotit).
function setWorldPosition(obj, world) {
  obj.position.copy(obj.parent.worldToLocal(world.clone()))
  obj.updateMatrixWorld(true)
}

// Se vede cu adevărat doar dacă și toți părinții lui se văd.
function isRendered(obj) {
  for (let o = obj; o; o = o.parent) if (!o.visible) return false
  return true
}

// O „piesă” = un grup de tip Part. Nu numărăm piesele aflate în interiorul altei piese.
function isPart(obj) {
  return obj.isGroup && (obj.userData.type === 'Part' || obj.userData.type === 'Unofficial_Part')
}

// Toate piesele (fără cele din interiorul altor piese) care respectă condiția.
function collectParts(root, predicate = () => true) {
  const parts = []
  const visit = (obj) => {
    if (isPart(obj)) {
      if (predicate(obj)) parts.push(obj)
      return
    }
    obj.children.forEach(visit)
  }
  visit(root)
  return parts
}

function countPieces(root) {
  return collectParts(root).length
}

// Cutia (în lume) a tot ce se vede. Box3.setFromObject nu ține cont de `visible`,
// așa că mergem singuri prin arbore și ne oprim la obiectele ascunse.
function visibleBox(root) {
  root.updateMatrixWorld(true)
  const box = new THREE.Box3()
  const visit = (obj) => {
    if (!obj.visible) return
    if (obj.isMesh) box.expandByObject(obj)
    obj.children.forEach(visit)
  }
  visit(root)
  return box
}

// Un mesh poate avea un material sau o listă de materiale.
const mapMaterials = (material, fn) => (Array.isArray(material) ? material.map(fn) : fn(material))

// Un punct rotund, luminos la mijloc, pentru scântei (desenat o singură dată).
let sparkleTextureCache = null
function sparkleTexture() {
  if (sparkleTextureCache) return sparkleTextureCache
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gradient.addColorStop(0, 'rgba(255,255,255,1)')
  gradient.addColorStop(0.4, 'rgba(255,255,255,0.6)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  sparkleTextureCache = new THREE.CanvasTexture(canvas)
  return sparkleTextureCache
}

const toPlain = (box) => ({ min: box.min.toArray(), max: box.max.toArray() })

const prefersReducedMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

const easeOutBack = (t) => {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

function disposeObject(root) {
  root.traverse((obj) => {
    obj.geometry?.dispose()
  })
}
