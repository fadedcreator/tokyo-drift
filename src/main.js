import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x1a1a2e)

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.shadowMap.enabled = true
renderer.domElement.style.display = 'block'
document.body.style.margin = '0'
document.body.style.background = '#000'
document.body.appendChild(renderer.domElement)

// Road
const roadGeo = new THREE.PlaneGeometry(12, 500)
const roadMat = new THREE.MeshStandardMaterial({ color: 0x222222 })
const road = new THREE.Mesh(roadGeo, roadMat)
road.rotation.x = -Math.PI / 2
scene.add(road)

// Pavement
const paveMat = new THREE.MeshStandardMaterial({ color: 0x555555 })
for (let side of [-1, 1]) {
  const pave = new THREE.Mesh(new THREE.PlaneGeometry(8, 500), paveMat)
  pave.rotation.x = -Math.PI / 2
  pave.position.x = side * 10
  scene.add(pave)
}

// Barriers
const barrierMat = new THREE.MeshStandardMaterial({ color: 0xcccccc })
for (let i = -20; i < 20; i++) {
  for (let side of [-1, 1]) {
    const barrier = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.8, 2), barrierMat)
    barrier.position.set(side * 6.5, 0.4, i * 5)
    scene.add(barrier)
  }
}

// Buildings
const buildingColors = [0x1a1a3e, 0x2a1a2e, 0x1e2a1e, 0x2e2a1a]
for (let i = -20; i < 20; i++) {
  for (let side of [-1, 1]) {
    const h = 4 + Math.random() * 12
    const w = 3 + Math.random() * 4
    const building = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, 4),
      new THREE.MeshStandardMaterial({ color: buildingColors[Math.floor(Math.random() * 4)] })
    )
    building.position.set(side * (16 + Math.random() * 4), h / 2, i * 8)
    scene.add(building)
  }
}

// Road lines
const lineMat = new THREE.MeshStandardMaterial({ color: 0xffffff })
for (let i = -20; i < 20; i++) {
  const line = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 3), lineMat)
  line.rotation.x = -Math.PI / 2
  line.position.set(0, 0.01, i * 8)
  scene.add(line)
}

// Car
const car = new THREE.Group()
car.position.y = 0
scene.add(car)

const loader = new GLTFLoader()
loader.load('/cars/nissan_skyline/scene.gltf', (gltf) => {
  const model = gltf.scene
  model.scale.set(0.01, 0.01, 0.01)
  model.rotation.y = Math.PI
  car.add(model)
})

const sun = new THREE.DirectionalLight(0xffffff, 0.3)
sun.position.set(5, 10, 5)
scene.add(sun)
scene.add(new THREE.AmbientLight(0xffffff, 0.4))

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

const keys = {}
window.addEventListener('keydown', e => keys[e.key] = true)
window.addEventListener('keyup', e => keys[e.key] = false)

let speed = 0
let carAngle = 0
let velX = 0
let velZ = 0

function update() {
  if (keys['ArrowUp'] || keys['w']) speed = Math.min(speed + 0.003, 0.15)
  else if (keys['ArrowDown'] || keys['s']) speed = Math.max(speed - 0.008, -0.1)
  else speed *= 0.96

  const steerStrength = 0.012 * Math.min(Math.abs(speed) / 0.2, 1)
  if (keys['ArrowLeft'] || keys['a']) carAngle += steerStrength
  if (keys['ArrowRight'] || keys['d']) carAngle -= steerStrength

  const forwardX = -Math.sin(carAngle)
  const forwardZ = -Math.cos(carAngle)

  const targetVelX = forwardX * speed
  const targetVelZ = forwardZ * speed

  const grip = keys[' '] ? 0.05 : 0.92
velX = velX * (1 - grip) + targetVelX * grip
velZ = velZ * (1 - grip) + targetVelZ * grip
if (keys[' ']) carAngle += (keys['ArrowLeft'] || keys['a']) ? 0.015 : (keys['ArrowRight'] || keys['d']) ? -0.015 : 0
  velX = velX * (1 - grip) + targetVelX * grip
  velZ = velZ * (1 - grip) + targetVelZ * grip

  car.position.x += velX
  car.position.z += velZ
  car.rotation.y = carAngle

  const camTargetX = car.position.x + Math.sin(carAngle) * 9
  const camTargetZ = car.position.z + Math.cos(carAngle) * 9
  camera.position.x += (camTargetX - camera.position.x) * 0.1
  camera.position.z += (camTargetZ - camera.position.z) * 0.1
  camera.position.y = 3.5
  camera.lookAt(car.position)
}
// Street lights
const lightPolemat = new THREE.MeshStandardMaterial({ color: 0x888888 })
const lightGlowMat = new THREE.MeshStandardMaterial({ color: 0xffffaa, emissive: 0xffffaa, emissiveIntensity: 1 })

for (let i = -20; i < 20; i++) {
  for (let side of [-1, 1]) {
    // Pole
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.15, 4, 0.15), lightPolemat)
    pole.position.set(side * 6, 2, i * 12)
    scene.add(pole)

    // Light head
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.6), lightGlowMat)
    head.position.set(side * 6, 4.1, i * 12)
    scene.add(head)

    // Actual point light
    const pointLight = new THREE.PointLight(0xffffaa, 1.5, 15)
    pointLight.position.set(side * 6, 4, i * 12)
    scene.add(pointLight)
  }
}

// Neon building lights
const neonColors = [0xff0080, 0x00ffff, 0xff6600, 0x00ff88, 0xff00ff]
for (let i = -20; i < 20; i++) {
  for (let side of [-1, 1]) {
    const color = neonColors[Math.floor(Math.random() * neonColors.length)]
    const neonMat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.8 })
    const neon = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.5, 0.1), neonMat)
    neon.position.set(side * (14 + Math.random() * 5), 3 + Math.random() * 4, i * 8 + Math.random() * 4)
    scene.add(neon)
  }
}
const composer = new EffectComposer(renderer)
composer.addPass(new RenderPass(scene, camera))
composer.addPass(new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.8,  // strength
  0.4,  // radius
  0.2   // threshold
))

function animate() {
  requestAnimationFrame(animate)
  update()
  composer.render()
}

animate()