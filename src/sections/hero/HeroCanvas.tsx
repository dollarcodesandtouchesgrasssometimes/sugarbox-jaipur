import { useGLTF } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useRef, useState } from 'react'
import { MathUtils, NeutralToneMapping, type Group } from 'three'
import { Model, modelUrl } from '@/components/three/Model'
import { Studio } from '@/components/three/Studio'
import { heroSlides, type Ingredient } from '@/data/hero'
import { isLowPower } from '@/utils/env'

export interface StageMotion { presence: number[]; product: { x: number; spin: number; scale: number; on: number }[] }
interface Props { stage: StageMotion; active: number; running: boolean; onReady: () => void }

const pointer = { x: 0, y: 0 }
const cookieIndex = heroSlides.findIndex((s) => s.slug === 'nutella-cookie-lava-bomb')
/** Share of the poster's width that the cookie itself fills */
const COOKIE_FILL = 0.985

export default function HeroCanvas({ stage, active, running, onReady }: Props) {
  // the visible slide loads first, the rest once it is ready
  const [all, setAll] = useState(false)
  useEffect(() => {
    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') { pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1 } }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])
  return (
    <Canvas className="hero-canvas" frameloop={running ? 'always' : 'never'} dpr={[1, isLowPower() ? 1.25 : 1.75]} camera={{ position: [0, 0, 24], fov: 20 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: NeutralToneMapping, toneMappingExposure: 1.1 }} aria-hidden>
      <Studio />
      {heroSlides.map((s, i) => (i === active || all) && (
        <Suspense key={s.slug} fallback={null}>
          {s.ingredients.map((g, k) => <Floating key={k} g={g} seed={k + i * 7} slide={i} stage={stage} />)}
          {i === cookieIndex && <Cookie stage={stage} scale={s.scale} />}
          {i === active && !all && <Ready onReady={() => { setAll(true); onReady() }} />}
        </Suspense>
      ))}
    </Canvas>
  )
}

/** Mounts only when its Suspense siblings have loaded; waits two frames so the swap is invisible. */
function Ready({ onReady }: { onReady: () => void }) {
  const n = useRef(0)
  useFrame(() => { if (++n.current === 3) onReady() })
  return null
}

function Floating({ g, seed, slide, stage }: { g: Ingredient; seed: number; slide: number; stage: StageMotion }) {
  const ref = useRef<Group>(null)
  const { viewport: v, size } = useThree()
  const mobile = size.width < 768
  const place = mobile ? g.mobile : undefined
  const x = (((place || g).x) / 100 - 0.5) * v.width, y = (0.5 - ((place || g).y) / 100) * v.height
  const unit = mobile ? v.width * 0.0135 : Math.min(v.width, v.height) * 0.01
  const s = ((place && place.size) || g.size) * unit
  useFrame(({ clock }, dt) => {
    const o = ref.current; if (!o) return
    const p = stage.presence[slide]; o.visible = p > 0.004
    if (!o.visible) return
    const away = 1 - p, t = clock.elapsedTime * 0.45 + seed * 1.7, depth = g.size / 20
    // scatter outwards from the dessert, tumbling, then settle back
    const tx = x * (1 + away * 0.75) + pointer.x * -0.16 * depth, ty = y * (1 + away * 0.6) - away * 0.5 + Math.sin(t) * 0.045 + pointer.y * 0.12 * depth
    const k = 1 - Math.exp(-dt * 14)
    o.position.x = MathUtils.lerp(o.position.x, tx, k); o.position.y = MathUtils.lerp(o.position.y, ty, k)
    o.rotation.set(g.rot[0] + away * 1.6 + Math.sin(t * 0.8) * 0.05 + pointer.y * 0.08, g.rot[1] + away * 2 * (seed % 2 ? 1 : -1) + Math.cos(t * 0.7) * 0.06 + pointer.x * 0.12, g.rot[2] + away)
    o.scale.setScalar(Math.max(0.001, 0.25 + 0.75 * p) * (p < 0.2 ? p * 5 : 1))
  })
  if (mobile && g.mobile === false) return null
  return <Model ref={ref} name={g.model} size={s} position={[x, y, 0]} />
}

function Cookie({ stage, scale }: { stage: StageMotion; scale: number }) {
  const ref = useRef<Group>(null), spin = useRef<Group>(null)
  const { viewport: v, size, gl } = useThree()
  const [box, setBox] = useState<{ x: number; y: number; w: number }>()
  // line the model up with the poster it replaces
  useEffect(() => {
    const el = gl.domElement.closest('.hero')?.querySelector<HTMLElement>('[data-stage]'), host = gl.domElement.getBoundingClientRect()
    if (!el) return
    const r = el.getBoundingClientRect()
    setBox({ x: ((r.left + r.width / 2 - host.left) / host.width - 0.5) * v.width, y: (0.5 - (r.top + r.height / 2 - host.top) / host.height) * v.height, w: (r.width / host.width) * v.width })
  }, [gl, size, v.width, v.height])
  useFrame((_, dt) => {
    const o = ref.current, q = spin.current; if (!o || !q || !box) return
    const p = stage.product[cookieIndex]; o.visible = p.on > 0.5
    if (!o.visible) return
    const k = 1 - Math.exp(-dt * 6)
    o.position.set(box.x + p.x * box.w, box.y, 0); o.scale.setScalar(p.scale)
    o.rotation.x = MathUtils.lerp(o.rotation.x, 0.53 + pointer.y * 0.16, k)
    q.rotation.y = p.spin + MathUtils.lerp(q.rotation.y - q.userData.spin || 0, -0.5 + pointer.x * 0.5, k); q.userData.spin = p.spin
  })
  return box && <group ref={ref} rotation={[0.53, 0, 0]} position={[box.x, box.y, 0]}><group ref={spin} rotation={[0, -0.5, 0]} userData={{ spin: 0 }}><Model name="cookie" size={box.w * scale * COOKIE_FILL} /></group></group>
}

for (const g of heroSlides[0].ingredients) useGLTF.preload(modelUrl(g.model), false, true)
