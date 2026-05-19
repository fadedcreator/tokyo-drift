import * as THREE from 'three'

const scene = new THREE.Scene()
scene.background = new THREE.Color(0x1a1a2e)

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
camera.position.set(0, 3, 8)
camera.lookAt(0, 0, 0)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.shadowMap.enabled = true
renderer.domElement.style.display = 'block'
document.body.style.margin = '0'
document.body.style.background = '#000'
document.body.appendChild(renderer.domElement)

const groundGeo = new THREE.PlaneGeometry(20, 100)
const groundMat = new THREE.MeshStandardMaterial({ color: 0x333333 })
const ground = new THREE.Mesh(groundGeo, groundMat)
ground.rotation.x = -Math.PI / 2
ground.receiveShadow = true
scene.add(ground)

const carGeo = new THREE.BoxGeometry(2, 0.6, 4)
const carMat = new THREE.MeshStandardMaterial({ color: 0xff4400 })
const car = new THREE.Mesh(carGeo, carMat)
car.position.y = 0.3
car.castShadow = true
scene.add(car)

const sun = new THREE.DirectionalLight(0xffffff, 1)
sun.position.set(5, 10, 5)
sun.castShadow = true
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
const maxSpeed = 0.3

function update() {
  if (keys['ArrowUp'] || keys['w']) speed = Math.min(speed + 0.01, maxSpeed)
  else if (keys['ArrowDown'] || keys['s']) speed = Math.max(speed - 0.01, -maxSpeed / 2)
  else speed *= 0.95

  if (keys['ArrowLeft'] || keys['a']) car.rotation.y += 0.03
  if (keys['ArrowRight'] || keys['d']) car.rotation.y -= 0.03

  car.position.x -= Math.sin(car.rotation.y) * speed
  car.position.z -= Math.cos(car.rotation.y) * speed

  camera.position.x = car.position.x + Math.sin(car.rotation.y) * 8
  camera.position.z = car.position.z + Math.cos(car.rotation.y) * 8
  camera.position.y = car.position.y + 3
  camera.lookAt(car.position)
}

function animate() {
  requestAnimationFrame(animate)
  update()
  renderer.render(scene, camera)
}

animate()