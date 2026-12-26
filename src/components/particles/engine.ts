/**
 * 首屏的 3D 粒子「HAO」。互動與效果依同意的原型。
 * 整個模組（含 three.js）延遲載入，只在首頁、且使用者沒有要求減少動態時執行。
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DynamicDrawUsage,
  NormalBlending,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Sphere,
  Vector3,
  WebGLRenderer,
} from 'three'
import { hao, HAO_ASPECT } from '@/lib/shapes'

const VERTEX = `attribute float rd,dl;attribute vec3 dir;uniform float t,n,k,dk;uniform vec3 ptr;varying vec3 c;varying float a;void main(){float e=clamp((n-dl)/.43,0.,1.);e=1.-pow(1.-e,4.);vec3 p=position+dir*(1.-e)*3.2+vec3(sin(t*.7+rd*40.),cos(t*.6+rd*57.),sin(t*.5+rd*23.))*.022;float u=clamp((position.x+6.)/12.,0.,1.);vec3 A=vec3(.10,.20,1.),B=vec3(.44,.22,1.),C=vec3(.0,.62,.92);c=u<.5?mix(A,B,u*2.):mix(B,C,u*2.-1.);float h=smoothstep(2.4,0.,distance(position.xy,ptr.xy));float z=(position.z+.62)/1.24;c=mix(c,vec3(1.),dk*(.1+.28*h));c*=mix(1.,.82,(1.-dk)*(1.-z));a=e*(1.-dk*.28)*mix(.42,1.,clamp(z,0.,1.))*mix(.6,1.,rd);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=k*mix(.028,.062,rd*rd)*(1.+h*.45)/-m.z;}`

const FRAGMENT = `varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5);float q=smoothstep(.5,.34,d);if(q<.01)discard;gl_FragColor=vec4(c,a*q);
#include <colorspace_fragment>
}`

/** 取樣解析度；寬高比和字樣一致。 */
const GRID_W = 900
const GRID_H = Math.round(GRID_W / HAO_ASPECT)
/** 字樣在 3D 空間的寬度。 */
const WIDTH = 12
const DEPTH = 0.62
/** 指標推開粒子的半徑。 */
const RADIUS = 1.55
const HALF_FOV = Math.tan((14 * Math.PI) / 180)

function createGeometry(count: number) {
  let seed = 7
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647

  // 把字樣分成輪廓和內部：輪廓的點分布在側面，內部的點在前後兩面，形成立體字。
  const inside = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < GRID_W && y < GRID_H && hao((x + 0.5) / GRID_W, (y + 0.5) / GRID_H)
  const edge: number[] = []
  const face: number[] = []
  for (let y = 0; y < GRID_H; y++) {
    for (let x = 0; x < GRID_W; x++) {
      if (!inside(x, y)) continue
      const surrounded =
        inside(x - 2, y) && inside(x + 2, y) && inside(x, y - 2) && inside(x, y + 2)
      ;(surrounded ? face : edge).push(x, y)
    }
  }

  const scale = WIDTH / GRID_W
  const home = new Float32Array(count * 3)
  const seeds = new Float32Array(count)
  const delays = new Float32Array(count)
  const directions = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const onEdge = i < count * 0.58
    const source = onEdge ? edge : face
    const k = Math.floor((random() * source.length) / 2) * 2
    const j = i * 3
    home[j] = (source[k] + random() - GRID_W / 2) * scale
    home[j + 1] = (GRID_H / 2 - source[k + 1] - random()) * scale
    home[j + 2] = onEdge ? (random() * 2 - 1) * DEPTH : random() < 0.6 ? DEPTH : -DEPTH
    seeds[i] = random()
    delays[i] = ((home[j] + 6) / 12) * 0.45 + random() * 0.12
    const t = random() * Math.PI * 2
    const q = Math.acos(random() * 2 - 1)
    directions[j] = Math.sin(q) * Math.cos(t)
    directions[j + 1] = Math.sin(q) * Math.sin(t)
    directions[j + 2] = Math.cos(q)
  }

  const position = new BufferAttribute(home.slice(), 3)
  position.setUsage(DynamicDrawUsage)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', position)
  geometry.setAttribute('rd', new BufferAttribute(seeds, 1))
  geometry.setAttribute('dl', new BufferAttribute(delays, 1))
  geometry.setAttribute('dir', new BufferAttribute(directions, 3))
  geometry.boundingSphere = new Sphere(new Vector3(), 50)
  return { geometry, position, home, seeds, directions }
}

interface Options {
  /** 鋪滿首屏、放 canvas 的容器。 */
  host: HTMLElement
  /** 字樣要落在哪裡（由 CSS 決定位置和大小）。 */
  stage: HTMLElement
  /** 接收滑鼠與觸控的範圍。 */
  surface: HTMLElement
  /** 是否播放開場聚合。 */
  intro: boolean
}

/** 建立粒子並開始繪製，回傳釋放所有資源的函式。沒有 WebGL 時丟出例外。 */
export function mountParticles({ host, stage, surface, intro }: Options): () => void {
  const renderer = new WebGLRenderer({ antialias: false, alpha: true })
  const canvas = renderer.domElement
  renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio, 1), 2))
  host.append(canvas)

  const count = innerWidth < 600 ? 9000 : 18000
  const { geometry, position, home, seeds, directions } = createGeometry(count)
  const positions = position.array as Float32Array
  const velocity = new Float32Array(count * 3)
  const uniforms = {
    t: { value: 0 },
    n: { value: intro ? 0 : 1 },
    k: { value: 1 },
    dk: { value: 0 },
    ptr: { value: new Vector3(99, 99, 0) },
  }
  const material = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
  })
  const scene = new Scene()
  const cloud = new Points(geometry, material)
  scene.add(cloud)
  const camera = new PerspectiveCamera(28, 1, 0.1, 200)

  const pointer = new Vector3(99, 99, 0)
  const rest = new Vector3()
  let halfW = 1
  let halfH = 1
  let tiltX = 0
  let tiltY = 0
  let targetX = 0
  let targetY = 0
  let active = false
  let inView = true
  let frame = 0
  let last = performance.now()
  // 指標離開後，物理運算還要跑一段時間讓粒子回到原位。
  let settle = 0

  const request = () => {
    if (!frame && inView && !document.hidden) frame = requestAnimationFrame(render)
  }

  function step(dt: number) {
    const damping = Math.exp(-7.5 * dt)
    for (let i = 0; i < count; i++) {
      const j = i * 3
      let fx = (home[j] - positions[j]) * 46
      let fy = (home[j + 1] - positions[j + 1]) * 46
      let fz = (home[j + 2] - positions[j + 2]) * 46
      if (active) {
        const x = home[j] - pointer.x
        const y = home[j + 1] - pointer.y
        const q = x * x + y * y
        if (q < RADIUS * RADIUS) {
          const length = Math.sqrt(q) || 0.01
          const strength = (1 - length / RADIUS) * (24 + seeds[i] * 28)
          fx += ((x / length) * 0.75 + directions[j] * 0.8) * strength
          fy += ((y / length) * 0.75 + directions[j + 1] * 0.8) * strength
          fz += (directions[j + 2] * 0.9 + 0.35) * strength
        }
      }
      velocity[j] = (velocity[j] + fx * dt) * damping
      velocity[j + 1] = (velocity[j + 1] + fy * dt) * damping
      velocity[j + 2] = (velocity[j + 2] + fz * dt) * damping
      positions[j] += velocity[j] * dt
      positions[j + 1] += velocity[j + 1] * dt
      positions[j + 2] += velocity[j + 2] * dt
    }
    position.needsUpdate = true
  }

  function render(now: number) {
    frame = 0
    const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000))
    last = now
    const ease = 1 - Math.exp(-dt * 4)
    uniforms.t.value += dt
    uniforms.n.value = Math.min(1, uniforms.n.value + dt / 1.7)
    tiltX += (targetX - tiltX) * ease
    tiltY += (targetY - tiltY) * ease
    if (active) settle = 2
    if (settle > 0) {
      settle -= dt
      step(dt)
    }
    uniforms.ptr.value.lerp(
      active ? pointer : rest.set(pointer.x, 99, 0),
      active ? 1 : ease * 0.4,
    )
    cloud.rotation.set(tiltX * 0.14 + 0.05, tiltY * 0.26 - 0.2, 0)
    renderer.render(scene, camera)
    request()
  }

  const resize = () => {
    const box = host.getBoundingClientRect()
    const target = stage.getBoundingClientRect()
    if (!box.width || !target.width) return
    renderer.setSize(box.width, box.height)
    camera.aspect = box.width / box.height
    // 讓 12 單位寬的字樣剛好等於版面上預留的寬度。
    camera.position.z = (WIDTH * box.width) / target.width / (2 * HALF_FOV * camera.aspect)
    camera.updateProjectionMatrix()
    halfH = camera.position.z * HALF_FOV
    halfW = halfH * camera.aspect
    const unit = (2 * halfH) / box.height
    cloud.position.x = (target.left + target.width / 2 - box.left - box.width / 2) * unit
    cloud.position.y = (box.height / 2 - (target.top + target.height / 2 - box.top)) * unit
    uniforms.k.value = (box.height * renderer.getPixelRatio()) / HALF_FOV / 2
    request()
  }

  const paint = () => {
    const dark = document.documentElement.dataset.theme === 'dark'
    uniforms.dk.value = dark ? 1 : 0
    material.blending = dark ? AdditiveBlending : NormalBlending
    material.needsUpdate = true
    request()
  }

  const move = (event: PointerEvent) => {
    const box = host.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * 2 - 1
    const y = 1 - ((event.clientY - box.top) / box.height) * 2
    pointer.set(x * halfW - cloud.position.x, y * halfH - cloud.position.y, 0)
    active = true
    targetY = x
    targetX = -y
    request()
  }
  const leave = () => {
    active = false
    targetX = targetY = 0
    request()
  }
  const up = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') leave()
  }
  const resume = () => {
    last = performance.now()
    if (document.hidden) {
      cancelAnimationFrame(frame)
      frame = 0
    } else request()
  }

  surface.addEventListener('pointermove', move)
  surface.addEventListener('pointerleave', leave)
  surface.addEventListener('pointercancel', leave)
  surface.addEventListener('pointerup', up)
  document.addEventListener('visibilitychange', resume)
  const visibility = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    if (inView) resume()
    else {
      cancelAnimationFrame(frame)
      frame = 0
    }
  })
  visibility.observe(host)
  const sizing = new ResizeObserver(resize)
  sizing.observe(host)
  sizing.observe(stage)
  const theme = new MutationObserver(paint)
  theme.observe(document.documentElement, { attributeFilter: ['data-theme'] })

  paint()
  resize()

  return () => {
    cancelAnimationFrame(frame)
    // 之後任何回呼都不能再排下一幀。
    inView = false
    surface.removeEventListener('pointermove', move)
    surface.removeEventListener('pointerleave', leave)
    surface.removeEventListener('pointercancel', leave)
    surface.removeEventListener('pointerup', up)
    document.removeEventListener('visibilitychange', resume)
    visibility.disconnect()
    sizing.disconnect()
    theme.disconnect()
    geometry.dispose()
    material.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
  }
}
