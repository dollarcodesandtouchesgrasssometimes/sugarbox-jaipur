import { useGLTF } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useRef, useState } from 'react'
import { MathUtils, NeutralToneMapping, type Group, type Material, type Mesh } from 'three'
import { Model, modelUrl } from '@/components/three/Model'
import { sceneRatio, SteadyFrames, step } from '@/components/three/Quality'
import { Studio } from '@/components/three/Studio'
import { heroSlides, type HeroSlide, type Ingredient } from '@/data/hero'
import { isCovered } from '@/utils/env'

export interface StageMotion { /** asks for a new frame */ wake: () => void; presence: number[]; product: { x: number; spin: number; scale: number; on: number }[] }
interface Props { stage: StageMotion; active: number; running: boolean; onReady: () => void }

const pointer = { x: 0, y: 0 }
const cookieIndex = heroSlides.findIndex((s) => s.slug === 'nutella-cookie-lava-bomb')
/** Share of the poster's width that the cookie itself fills */
const COOKIE_FILL = 0.985

export default function HeroCanvas({ stage, active, running, onReady }: Props) {
  // the first slide loads alone; its neighbours follow one at a time while the page is quiet
  const [first] = useState(active)
  const [loaded, setLoaded] = useState([first])
  const n = heroSlides.length
  const more = () => {
    if (loaded.length === 1) onReady()
    const next = [1, n - 1, ...heroSlides.keys()].map((d) => (first + d) % n).find((i) => !loaded.includes(i))
    if (next !== undefined) (window.requestIdleCallback ?? setTimeout)(() => setLoaded((l) => (l.includes(next) ? l : [...l, next])))
  }
  const mounted = loaded.includes(active) ? loaded : [...loaded, active]
  return (
    <Canvas className="hero-canvas" frameloop={running ? 'demand' : 'never'} dpr={sceneRatio()} camera={{ position: [0, 0, 24], fov: 20 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: NeutralToneMapping, toneMappingExposure: 1.1 }} aria-hidden>
      <Studio /><SteadyFrames /><Wake stage={stage} />
      {mounted.map((i) => (
        <Suspense key={heroSlides[i].slug} fallback={null}>
          <Slide slide={heroSlides[i]} i={i} stage={stage} onDrawn={i === loaded.at(-1) ? more : undefined} />
        </Suspense>
      ))}
    </Canvas>
  )
}

function Wake({ stage }: { stage: StageMotion }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    stage.wake = () => invalidate()
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || isCovered()) return
      pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1; invalidate()
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => { stage.wake = () => {}; window.removeEventListener('pointermove', move) }
  }, [stage, invalidate])
  return null
}

/** Mounts once its models are in memory. Draws them for a few frames at no visible size, so shaders and textures reach the graphics card before anyone switches. */
function Slide({ slide, i, stage, onDrawn }: { slide: HeroSlide; i: number; stage: StageMotion; onDrawn?: () => void }) {
  const frames = useRef(0), invalidate = useThree((s) => s.invalidate)
  const last = !!onDrawn
  useEffect(() => { if (last && frames.current >= 3) onDrawn?.(); invalidate() }, [last, invalidate]) // eslint-disable-line react-hooks/exhaustive-deps -- only when this slide becomes the last one in line
  useFrame(() => { if (frames.current < 3) { if (++frames.current === 3) onDrawn?.(); invalidate() } })
  return <>
    {slide.ingredients.map((g, k) => <Floating key={k} g={g} side={k % 2 ? 1 : -1} slide={i} stage={stage} warm={frames} />)}
    {i === cookieIndex && <Cookie stage={stage} scale={slide.scale} lift={slide.lift} warm={frames} />}
  </>
}

interface Part { stage: StageMotion; warm: { current: number } }

function Floating({ g, side, slide, stage, warm }: { g: Ingredient; side: number; slide: number } & Part) {
  const ref = useRef<Group>(null)
  const { viewport: v, size, invalidate } = useThree()
  const mobile = size.width < 768, place = mobile ? g.mobile : g
  const x = ((place?.x ?? 0) / 100 - 0.5) * v.width, y = (0.5 - (place?.y ?? 0) / 100) * v.height
  const s = (place?.size ?? 0) * (mobile ? v.width * 0.0135 : Math.min(v.width, v.height) * 0.01)
  useFrame((_, dt) => {
    const o = ref.current; if (!o) return
    const p = stage.presence[slide]; o.visible = p > 0.004 || warm.current < 3
    if (!o.visible) return
    // scatter outwards from the dessert, tumbling, then settle back and rest
    const away = 1 - p, depth = g.size / 14, k = 1 - Math.exp(-step(dt) * 9)
    const tx = x * (1 + away * 0.6) + pointer.x * -0.14 * depth, ty = y * (1 + away * 0.5) - away * 0.4 + pointer.y * 0.1 * depth
    const rx = g.rot[0] + away * 1.4 + pointer.y * 0.1, ry = g.rot[1] + away * 1.8 * side + pointer.x * 0.16
    if (Math.abs(tx - o.position.x) + Math.abs(ty - o.position.y) + Math.abs(ry - o.rotation.y) + Math.abs(rx - o.rotation.x) > 0.002) invalidate()
    o.position.x = MathUtils.lerp(o.position.x, tx, k); o.position.y = MathUtils.lerp(o.position.y, ty, k)
    o.rotation.set(MathUtils.lerp(o.rotation.x, rx, k), MathUtils.lerp(o.rotation.y, ry, k), g.rot[2] + away * 0.8)
    o.scale.setScalar(Math.max(0.001, (0.4 + 0.6 * p) * Math.min(1, p * 4)))
  })
  if (!place) return null
  return <Model ref={ref} name={g.model} size={s} position={[x, y, 0]} rotation={g.rot} />
}

function Cookie({ scale, lift, stage, warm }: { scale: number; lift: number } & Part) {
  const ref = useRef<Group>(null), spin = useRef<Group>(null), skin = useRef<Material[]>([])
  const { viewport: v, size, gl, invalidate } = useThree()
  const [box, setBox] = useState<{ x: number; y: number; w: number }>()
  // line the model up with the poster it replaces
  useEffect(() => {
    const el = gl.domElement.closest('.hero')?.querySelector<HTMLElement>('[data-stage]'), host = gl.domElement.getBoundingClientRect()
    if (!el) return
    const r = el.getBoundingClientRect()
    setBox({ x: ((r.left + r.width / 2 - host.left) / host.width - 0.5) * v.width, y: (0.5 - (r.top + r.height * (0.5 - lift / 100) - host.top) / host.height) * v.height, w: (r.width / host.width) * v.width })
    invalidate()
  }, [gl, size, v.width, v.height, lift, invalidate])
  // its own copy of the surface, so it can fade; see-through from the start, because changing that later rebuilds the shader
  useEffect(() => {
    const mine: Material[] = []
    ref.current?.traverse((o) => { const m = o as Mesh; if (!m.isMesh) return; const c = (m.material as Material).clone(); c.transparent = true; m.material = c; mine.push(c) })
    skin.current = mine
    return () => mine.forEach((m) => m.dispose())
  }, [box])
  useFrame((_, dt) => {
    const o = ref.current, q = spin.current; if (!o || !q || !box) return
    const p = stage.product[cookieIndex]; o.visible = p.on > 0.004 || warm.current < 3
    if (!o.visible) return
    const k = 1 - Math.exp(-step(dt) * 6), rx = 0.53 + pointer.y * 0.14, d = q.userData as { look: number }, look = -0.5 + pointer.x * 0.42
    if (Math.abs(rx - o.rotation.x) + Math.abs(look - d.look) > 0.0015) invalidate()
    skin.current.forEach((m) => { m.opacity = p.on })
    o.position.set(box.x + p.x * box.w, box.y, 0); o.scale.setScalar(p.scale)
    o.rotation.x = MathUtils.lerp(o.rotation.x, rx, k); d.look = MathUtils.lerp(d.look, look, k); q.rotation.y = p.spin + d.look
  })
  return box && <group ref={ref} rotation={[0.53, 0, 0]} position={[box.x, box.y, 0]}><group ref={spin} rotation={[0, -0.5, 0]} userData={{ look: -0.5 }}><Model name="cookie" size={box.w * scale * COOKIE_FILL} /></group></group>
}

for (const g of heroSlides[0].ingredients) useGLTF.preload(modelUrl(g.model), false, true)
