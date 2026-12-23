import { useGLTF } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useRef, useState } from 'react'
import { MathUtils, NeutralToneMapping, type Group } from 'three'
import { Model, modelUrl } from '@/components/three/Model'
import { sceneRatio, SteadyFrames, step } from '@/components/three/Quality'
import { Studio } from '@/components/three/Studio'
import { heroSlides, type HeroSlide, type Ingredient } from '@/data/hero'
import { isCovered } from '@/utils/env'
import { whenQuiet } from '@/utils/quiet'
import { spinStep, type Spin } from '@/utils/spin'

export interface StageMotion {
  /** asks for a new frame */ wake: () => void
  /** 0 = scattered, 1 = settled, per slide */ presence: number[]
  /** where the switch has put the cookie. x is in stage widths; turn is on top of its own spin */ cookie: { x: number; turn: number; scale: number; on: boolean }
  /** the visitor's hand: hovering, or a finger that has turned it by `drag` radians since the last frame */ held: boolean; touch: boolean; drag: number
}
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
    if (next !== undefined) whenQuiet(() => setLoaded((l) => (l.includes(next) ? l : [...l, next])))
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
  const drift = useRef({ x: 0, y: 0 })
  useFrame((_, dt) => {
    const o = ref.current; if (!o) return
    const p = stage.presence[slide]; o.visible = p > 0.004 || warm.current < 3
    if (!o.visible) return
    // the switch places it exactly; only the pointer's nudge is smoothed
    const away = 1 - p, depth = g.size / 14, k = 1 - Math.exp(-step(dt) * 7), d = drift.current
    if (Math.abs(pointer.x - d.x) + Math.abs(pointer.y - d.y) > 0.004) invalidate()
    d.x = MathUtils.lerp(d.x, pointer.x, k); d.y = MathUtils.lerp(d.y, pointer.y, k)
    o.position.set(x * (1 + away * 0.85) - d.x * 0.14 * depth, y * (1 + away * 0.7) + away * side * 0.9 + d.y * 0.1 * depth, away * 2)
    o.rotation.set(g.rot[0] + away * 1.9 + d.y * 0.1, g.rot[1] + away * 2.4 * side + d.x * 0.16, g.rot[2] + away * 1.1 * side)
    o.scale.setScalar(Math.max(0.001, Math.min(1, p * 2.2)))
  })
  if (!place) return null
  return <Model ref={ref} name={g.model} size={s} position={[x, y, 0]} rotation={g.rot} />
}

const REST = -0.5, TILT = 0.53

function Cookie({ scale, lift, stage, warm }: { scale: number; lift: number } & Part) {
  const ref = useRef<Group>(null), turn = useRef<Group>(null), spin = useRef<Spin>({ angle: REST, speed: 0, target: null }), lean = useRef(0)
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
  useFrame((_, dt) => {
    const o = ref.current, q = turn.current, p = stage.cookie, s = spin.current; if (!o || !q || !box) return
    o.visible = p.on || warm.current < 3
    if (!o.visible) { s.angle = REST; s.speed = 0; s.target = null; return }
    const t = step(dt)
    if (stage.touch) { s.angle += stage.drag; s.speed = MathUtils.lerp(s.speed, stage.drag / t, 0.35); s.target = null; stage.drag = 0 } // the finger is in charge
    else if (spinStep(s, stage.held, REST, t)) invalidate()
    // a small lean towards the visitor says "yes, this moves" at once
    const to = stage.held || stage.touch ? 1 : 0; lean.current = MathUtils.lerp(lean.current, to, 1 - Math.exp(-t * 9))
    if (Math.abs(to - lean.current) > 0.003) invalidate()
    o.position.set(box.x + p.x * box.w, box.y, 0); o.scale.setScalar(p.scale * (1 + 0.02 * lean.current))
    o.rotation.x = TILT + 0.07 * lean.current; q.rotation.y = s.angle + p.turn
    gl.domElement.dataset.angle = (s.angle - REST).toFixed(3)
  })
  return box && <group ref={ref} rotation={[TILT, 0, 0]} position={[box.x, box.y, 0]}><group ref={turn} rotation={[0, REST, 0]}><Model name="cookie" size={box.w * scale * COOKIE_FILL} /></group></group>
}

for (const g of heroSlides[0].ingredients) useGLTF.preload(modelUrl(g.model), false, true)
