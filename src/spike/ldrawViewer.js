// Viewer 3D pentru modele LDraw, fără React, ca să poată fi refolosit oriunde.
// Folosire:
//   const viewer = createLDrawViewer(containerElement)
//   const info = await viewer.load('/models/model.mpd')
//   viewer.dispose()

import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { LDrawLoader } from 'three/addons/loaders/LDrawLoader.js'
import { LDrawConditionalLineMaterial } from 'three/addons/materials/LDrawConditionalLineMaterial.js'

export function createLDrawViewer(container) {
  // --- scena, camera, renderer ---
  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(window.devicePixelRatio)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  container.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0xeef3f6)
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture

  const camera = new THREE.PerspectiveCamera(45, 1, 1, 20000)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true

  let model = null
  let disposed = false
  let loadToken = 0
  let currentStep = -1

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

  renderer.setAnimationLoop(() => {
    controls.update()
    renderer.render(scene, camera)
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
    const center = box.getCenter(new THREE.Vector3())
    const radius = box.getSize(new THREE.Vector3()).length() * 0.5
    controls.target.copy(center)
    camera.position.set(-1.6, 0.9, 1.4).normalize().multiplyScalar(radius * 2.4).add(center)
    camera.near = radius / 100
    camera.far = radius * 20
    camera.updateProjectionMatrix()
    controls.update()
  }

  // Arată doar piesele până la pasul `step` inclusiv. -1 = nimic construit.
  function setStep(step) {
    if (!model) return
    const last = model.userData.numBuildingSteps - 1
    currentStep = Math.max(-1, Math.min(step, last))
    model.traverse((obj) => {
      if (obj.isGroup) obj.visible = obj.userData.buildingStep <= currentStep
    })
  }

  function dispose() {
    disposed = true
    renderer.setAnimationLoop(null)
    resizeObserver.disconnect()
    controls.dispose()
    if (model) disposeObject(model)
    scene.environment?.dispose()
    pmrem.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }

  return { load, setStep, dispose }
}

// O „piesă” = un grup de tip Part. Nu numărăm piesele aflate în interiorul altei piese.
function isPart(obj) {
  return obj.isGroup && (obj.userData.type === 'Part' || obj.userData.type === 'Unofficial_Part')
}

function countPieces(root) {
  let count = 0
  const visit = (obj) => {
    if (isPart(obj)) {
      count++
      return
    }
    obj.children.forEach(visit)
  }
  visit(root)
  return count
}

function disposeObject(root) {
  root.traverse((obj) => {
    obj.geometry?.dispose()
  })
}
