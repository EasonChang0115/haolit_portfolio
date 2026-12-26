/**
 * 全站唯一的 3D 粒子引擎。每顆粒子有一個「家」，用彈簧物理追過去：
 * 換形狀就是換家，拖曳版型就是移動家，滑鼠推開後也會自己回來。
 * 整個模組（含 three.js 與形狀）延遲載入。
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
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
import { type CloudSource, shape, type ShapeName } from '@/lib/shapes'

const VERTEX = `attribute float rd,dl;attribute vec3 dir;uniform float t,n,size,dk,span,wide;uniform vec3 ptr,A,B,C;varying vec3 c;varying float a;void main(){float e=clamp((n-dl)/.43,0.,1.);e=1.-pow(1.-e,4.);vec3 p=position+(dir*(1.-e)*.3+vec3(sin(t*.7+rd*40.),cos(t*.6+rd*57.),sin(t*.5+rd*23.))*.0022)*span;float u=clamp(position.x/wide+.5,0.,1.);c=u<.5?mix(A,B,u*2.):mix(B,C,u*2.-1.);float h=smoothstep(.2*span,0.,distance(position.xy,ptr.xy));float z=clamp(position.z/(.12*span)+.5,0.,1.);c=mix(c,vec3(1.),dk*.3*h);a=e*(1.-dk*.18)*mix(.55,1.,z)*mix(.62,1.,rd);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=size*mix(2.,4.6,rd*rd)*(1.+h*.45);}`

const FRAGMENT = `varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5);float q=smoothstep(.5,.3,d);if(q<.01)discard;gl_FragColor=vec4(c,a*q);
#include <colorspace_fragment>
}`

const HALF_FOV = Math.tan((14 * Math.PI) / 180)

/** `hero`：固定的立體角度加指標傾斜；`sway`：緩慢左右轉；`flat`：正面不轉，要和 SVG 對齊時用。 */
export type Pose = 'hero' | 'sway' | 'flat'

interface Options {
  /** 鋪滿互動範圍、放 canvas 的容器。 */
  host: HTMLElement
  /** 形狀要落在哪裡（由 CSS 決定位置和大小）。顏色也從這裡的 `--p1`–`--p3` 讀。 */
  stage: HTMLElement
  /** 接收滑鼠與觸控的範圍。 */
  surface: HTMLElement
  source: ShapeName | CloudSource
  pose: Pose
  /** 是否播放開場聚合。 */
  intro: boolean
  /** WebGL 中途失效時。 */
  onLost: () => void
}

export interface ParticleHandle {
  /** `burst` 讓粒子散開再聚合（換形狀）；拖曳微調時不要。 */
  morph: (source: ShapeName | CloudSource, burst: boolean) => void
  dispose: () => void
}

/** 建立粒子並開始繪製。沒有 WebGL 時丟出例外。 */
export function mountParticles(options: Options): ParticleHandle {
  const { host, stage, surface, pose, intro, onLost } = options
  const renderer = new WebGLRenderer({ antialias: false, alpha: true })
  const canvas = renderer.domElement
  renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio, 1), 2))
  host.append(canvas)

  const count = innerWidth < 600 ? 8000 : 17000
  const resolve = (source: ShapeName | CloudSource) =>
    (typeof source === 'string' ? shape(source) : source)(count)
  let target = resolve(options.source)
  const home = new Float32Array(target.points)
  const velocity = new Float32Array(count * 3)
  const seeds = new Float32Array(count)
  const delays = new Float32Array(count)
  const directions = new Float32Array(count * 3)
  let random = 7
  const next = () => (random = (random * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < count; i++) {
    seeds[i] = next()
    delays[i] = (home[i * 3] / target.width + 0.5) * 0.45 + next() * 0.12
    const t = next() * Math.PI * 2
    const q = Math.acos(next() * 2 - 1)
    directions.set([Math.sin(q) * Math.cos(t), Math.sin(q) * Math.sin(t), Math.cos(q)], i * 3)
  }

  const position = new BufferAttribute(home.slice(), 3)
  position.setUsage(DynamicDrawUsage)
  const positions = position.array as Float32Array
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', position)
  geometry.setAttribute('rd', new BufferAttribute(seeds, 1))
  geometry.setAttribute('dl', new BufferAttribute(delays, 1))
  geometry.setAttribute('dir', new BufferAttribute(directions, 3))
  geometry.boundingSphere = new Sphere(new Vector3(), 2000)

  const uniforms = {
    t: { value: 0 },
    n: { value: intro ? 0 : 1 },
    size: { value: 1 },
    dk: { value: 0 },
    span: { value: 1 },
    wide: { value: 1 },
    ptr: { value: new Vector3(1e6, 1e6, 0) },
    A: { value: new Color() },
    B: { value: new Color() },
    C: { value: new Color() },
  }
  const colors = [new Color(), new Color(), new Color()]
  const material = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
  })
  const scene = new Scene()
  const cloud = new Points(geometry, material)
  cloud.frustumCulled = false
  scene.add(cloud)
  const camera = new PerspectiveCamera(28, 1, 0.1, 20000)

  const pointer = new Vector3(1e6, 1e6, 0)
  let halfW = 1
  let halfH = 1
  let tiltX = 0
  let tiltY = 0
  let targetX = 0
  let targetY = 0
  let active = false
  let inView = true
  let disposed = false
  let frame = 0
  let last = performance.now()
  // 指標離開或換形狀後，物理運算還要跑一段時間讓粒子回到家。
  let settle = 0

  const paused = () => document.documentElement.dataset.motion === 'paused'
  const request = () => {
    if (!frame && !disposed && inView && !document.hidden)
      frame = requestAnimationFrame(render)
  }
  const span = () => Math.max(target.width, target.height)

  function step(dt: number) {
    const damping = Math.exp(-7.5 * dt)
    const radius = span() * 0.13
    for (let i = 0; i < count; i++) {
      const j = i * 3
      const k = 16 + seeds[i] * 34
      let fx = (home[j] - positions[j]) * k
      let fy = (home[j + 1] - positions[j + 1]) * k
      let fz = (home[j + 2] - positions[j + 2]) * k
      if (active) {
        const x = home[j] - pointer.x
        const y = home[j + 1] - pointer.y
        const q = x * x + y * y
        if (q < radius * radius) {
          const length = Math.sqrt(q) || radius / 100
          // 版型要能看清楚線條，推得比較輕。
          const strength =
            (1 - length / radius) * (20 + seeds[i] * 24) * radius * (pose === 'flat' ? 0.3 : 0.65)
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
    const still = paused()
    const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000))
    last = now
    const ease = still ? 1 : 1 - Math.exp(-dt * 4)
    colors.forEach((color, i) => [uniforms.A, uniforms.B, uniforms.C][i].value.lerp(color, ease))
    if (still) {
      // 暫停時直接到定位，畫一張就停。
      positions.set(home)
      velocity.fill(0)
      position.needsUpdate = true
      uniforms.n.value = 1
      uniforms.ptr.value.set(1e6, 1e6, 0)
      settle = 0
    } else {
      uniforms.t.value += dt
      uniforms.n.value = Math.min(1, uniforms.n.value + dt / 1.7)
      tiltX += (targetX - tiltX) * ease
      tiltY += (targetY - tiltY) * ease
      if (active) settle = Math.max(settle, 2)
      if (settle > 0) {
        settle -= dt
        step(dt)
      }
      uniforms.ptr.value.copy(pointer)
    }
    if (pose === 'hero') cloud.rotation.set(tiltX * 0.14 + 0.05, tiltY * 0.26 - 0.2, 0)
    else if (pose === 'sway')
      cloud.rotation.set(tiltX * 0.14, tiltY * 0.3 + Math.sin(uniforms.t.value / 2.6) * 0.14, 0)
    renderer.render(scene, camera)
    if (!still) request()
  }

  const resize = () => {
    const box = host.getBoundingClientRect()
    const area = stage.getBoundingClientRect()
    if (!box.width || !box.height || !area.width || !area.height) return
    renderer.setSize(box.width, box.height)
    camera.aspect = box.width / box.height
    // 形狀剛好放進版面上預留的區域。
    const pixels = Math.min(area.width / target.width, area.height / target.height)
    camera.position.z = box.height / pixels / (2 * HALF_FOV)
    camera.updateProjectionMatrix()
    halfH = camera.position.z * HALF_FOV
    halfW = halfH * camera.aspect
    cloud.position.x = (area.left + area.width / 2 - box.left - box.width / 2) / pixels
    cloud.position.y = (box.height / 2 - (area.top + area.height / 2 - box.top)) / pixels
    uniforms.span.value = span()
    uniforms.wide.value = target.width
    const scale = Math.min(1, Math.max(0.5, (span() * pixels) / 900))
    uniforms.size.value = renderer.getPixelRatio() * scale
    // setSize 會清掉畫布，這一幀內就要重畫。
    last = performance.now()
    cancelAnimationFrame(frame)
    frame = 0
    request()
  }

  const readColors = () => {
    const style = getComputedStyle(stage)
    colors.forEach((color, i) => color.setStyle(style.getPropertyValue(`--p${i + 1}`).trim()))
  }
  const paint = () => {
    const dark = document.documentElement.dataset.theme === 'dark'
    readColors()
    ;[uniforms.A, uniforms.B, uniforms.C].forEach((u, i) => u.value.copy(colors[i]))
    uniforms.dk.value = dark ? 1 : 0
    // 淺色底用加法混色會看不見。
    material.blending = dark ? AdditiveBlending : NormalBlending
    material.needsUpdate = true
    request()
  }

  const move = (event: PointerEvent) => {
    if (paused()) return
    const box = host.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * 2 - 1
    const y = 1 - ((event.clientY - box.top) / box.height) * 2
    pointer.set(x * halfW - cloud.position.x, y * halfH - cloud.position.y, 0)
    // 拖控制點的時候不推粒子。
    active = !(event.buttons && pose === 'flat')
    targetY = x
    targetX = -y
    request()
  }
  const leave = () => {
    active = false
    pointer.set(1e6, 1e6, 0)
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
  const lost = (event: Event) => {
    event.preventDefault()
    if (!disposed) onLost()
  }

  canvas.addEventListener('webglcontextlost', lost)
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
  const attributes = new MutationObserver((records) => {
    if (records.some((r) => r.attributeName === 'data-theme')) paint()
    else resume()
  })
  attributes.observe(document.documentElement, { attributeFilter: ['data-theme', 'data-motion'] })

  paint()
  resize()

  return {
    morph(source, burst) {
      target = resolve(source)
      home.set(target.points)
      if (burst && !paused()) {
        const force = Math.max(target.width, target.height) * 0.9
        for (let i = 0; i < count * 3; i++) velocity[i] += directions[i] * force * seeds[(i / 3) | 0]
      }
      settle = 2.8
      readColors()
      resize()
      request()
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      canvas.removeEventListener('webglcontextlost', lost)
      surface.removeEventListener('pointermove', move)
      surface.removeEventListener('pointerleave', leave)
      surface.removeEventListener('pointercancel', leave)
      surface.removeEventListener('pointerup', up)
      document.removeEventListener('visibilitychange', resume)
      visibility.disconnect()
      sizing.disconnect()
      attributes.disconnect()
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
