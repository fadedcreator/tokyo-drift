import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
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

const sun = new THREE.DirectionalLight(0xffffff, 1)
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

function animate() {
  requestAnimationFrame(animate)
  update()
  renderer.render(scene, camera)
}

animate()